#!/bin/bash
# Create or update the hourly Facebook sync: role, Lambda, schedule and failure alert.
# Needs the admin profile (claude-cli can't create roles or functions). Safe to run again.
set -euo pipefail

export AWS_PROFILE="${ADMIN_PROFILE:-default}" AWS_REGION=us-east-2 AWS_PAGER=""
ACCOUNT=019524460192
NAME=hhh-facebook-sync
ROLE=hhh-facebook-sync-role
BUCKET=www.huronhelpinghands.org
SECRET=huronfoodpantry/facebook-page-token
ALERT_EMAIL=admin@hookedonyutz.com
SOURCE="$(cd "$(dirname "$0")/.." && pwd)/lambda/hhh-facebook-sync.py"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "Running as $(aws sts get-caller-identity --query Arn --output text)"

cat > "$WORK/trust.json" <<JSON
{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"lambda.amazonaws.com"},"Action":"sts:AssumeRole"}]}
JSON
cat > "$WORK/policy.json" <<JSON
{"Version":"2012-10-17","Statement":[
 {"Effect":"Allow","Action":"secretsmanager:GetSecretValue","Resource":"arn:aws:secretsmanager:$AWS_REGION:$ACCOUNT:secret:$SECRET-*"},
 {"Effect":"Allow","Action":["s3:GetObject","s3:PutObject"],"Resource":"arn:aws:s3:::$BUCKET/news/*"},
 {"Effect":"Allow","Action":"s3:ListBucket","Resource":"arn:aws:s3:::$BUCKET","Condition":{"StringLike":{"s3:prefix":"news/*"}}},
 {"Effect":"Allow","Action":["logs:CreateLogStream","logs:PutLogEvents"],"Resource":"arn:aws:logs:$AWS_REGION:$ACCOUNT:log-group:/aws/lambda/$NAME:*"}
]}
JSON

aws iam get-role --role-name "$ROLE" >/dev/null 2>&1 ||
  aws iam create-role --role-name "$ROLE" --assume-role-policy-document "file://$WORK/trust.json" >/dev/null
aws iam put-role-policy --role-name "$ROLE" --policy-name facebook-sync --policy-document "file://$WORK/policy.json"
echo "Role ready"

aws logs create-log-group --log-group-name "/aws/lambda/$NAME" 2>/dev/null || true
aws logs put-retention-policy --log-group-name "/aws/lambda/$NAME" --retention-in-days 30

cp "$SOURCE" "$WORK/lambda_function.py"
(cd "$WORK" && zip -q function.zip lambda_function.py)
if aws lambda get-function --function-name "$NAME" >/dev/null 2>&1; then
  aws lambda update-function-code --function-name "$NAME" --zip-file "fileb://$WORK/function.zip" >/dev/null
  aws lambda wait function-updated --function-name "$NAME"
else
  for attempt in 1 2 3 4 5 6; do
    if aws lambda create-function --function-name "$NAME" --runtime python3.12 --timeout 60 --memory-size 128 \
      --handler lambda_function.lambda_handler --role "arn:aws:iam::$ACCOUNT:role/$ROLE" \
      --environment "Variables={SECRET_NAME=$SECRET,SITE_BUCKET=$BUCKET}" \
      --zip-file "fileb://$WORK/function.zip" >/dev/null 2>"$WORK/error"; then break; fi
    [ "$attempt" = 6 ] && { cat "$WORK/error"; exit 1; }
    echo "Waiting for the new role..."; sleep 5
  done
  aws lambda wait function-active-v2 --function-name "$NAME"
fi
echo "Lambda ready"

aws lambda invoke --function-name "$NAME" "$WORK/result.json" --query FunctionError --output text > "$WORK/status"
if [ "$(cat "$WORK/status")" != "None" ]; then
  echo "The first run failed, so the schedule was not turned on:"; cat "$WORK/result.json"; echo; exit 1
fi
echo "First run: $(cat "$WORK/result.json")"

TOPIC=$(aws sns create-topic --name hhh-alerts --query TopicArn --output text)
if ! aws sns list-subscriptions-by-topic --topic-arn "$TOPIC" --query 'Subscriptions[].Endpoint' --output text | grep -q "$ALERT_EMAIL"; then
  aws sns subscribe --topic-arn "$TOPIC" --protocol email --notification-endpoint "$ALERT_EMAIL" >/dev/null
  echo "Check $ALERT_EMAIL and click the confirmation link"
fi
aws cloudwatch put-metric-alarm --alarm-name hhh-facebook-sync-errors \
  --alarm-description "The pantry's Facebook posts have failed to update for 3 hours. The site keeps the last good posts." \
  --namespace AWS/Lambda --metric-name Errors --dimensions "Name=FunctionName,Value=$NAME" \
  --statistic Sum --period 3600 --evaluation-periods 3 --threshold 1 \
  --comparison-operator GreaterThanOrEqualToThreshold --treat-missing-data notBreaching --alarm-actions "$TOPIC"

RULE_ARN=$(aws events put-rule --name "$NAME" --schedule-expression "rate(1 hour)" --state ENABLED --query RuleArn --output text)
aws lambda add-permission --function-name "$NAME" --statement-id hourly --action lambda:InvokeFunction \
  --principal events.amazonaws.com --source-arn "$RULE_ARN" >/dev/null 2>&1 || true
aws events put-targets --rule "$NAME" --targets "Id=lambda,Arn=arn:aws:lambda:$AWS_REGION:$ACCOUNT:function:$NAME" >/dev/null
echo "Hourly schedule on. Done."
