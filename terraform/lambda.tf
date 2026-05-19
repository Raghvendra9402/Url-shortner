data "archive_file" "post_url_function_zip" {
  type        = "zip"
  source_file = "../post-url-function/dist/index.js"
  output_path = "../post-url-function/function.zip"
}

data "archive_file" "redirect_url_function_zip" {
  type        = "zip"
  source_file = "../redirect-url-function/dist/index.js"
  output_path = "../redirect-url-function/function.zip"
}

resource "aws_lambda_function" "post_url_shorten" {
  function_name    = "post_url_function_tf"
  filename         = data.archive_file.post_url_function_zip.output_path
  source_code_hash = data.archive_file.post_url_function_zip.output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs24.x"
  role             = aws_iam_role.lambda_exec.arn

  environment {
    variables = {
      TABLE_NAME = aws_dynamodb_table.url_shorten_table.name
    }
  }
}

resource "aws_lambda_function" "redirect_url_shorten" {
  function_name    = "redirect_url_function_tf"
  filename         = data.archive_file.redirect_url_function_zip.output_path
  source_code_hash = data.archive_file.redirect_url_function_zip.output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs24.x"
  role             = aws_iam_role.lambda_exec.arn

   environment {
    variables = {
      TABLE_NAME = aws_dynamodb_table.url_shorten_table.name
    }
  }
}

resource "aws_cloudwatch_log_group" "post_lambda_log_group" {
  name              = "/aws/lambda/${aws_lambda_function.post_url_shorten.function_name}"
  retention_in_days = 30
}

resource "aws_cloudwatch_log_group" "redirect_lambda_log_group" {
  name              = "/aws/lambda/${aws_lambda_function.redirect_url_shorten.function_name}"
  retention_in_days = 30
}

resource "aws_lambda_permission" "post_url_apigw" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.post_url_shorten.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.url_shorten_api.execution_arn}/*/*"
}

resource "aws_lambda_permission" "redirect_url_apigw" {
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.redirect_url_shorten.function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_apigatewayv2_api.url_shorten_api.execution_arn}/*/*"
}
