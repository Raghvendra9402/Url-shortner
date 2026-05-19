resource "aws_apigatewayv2_api" "url_shorten_api" {
  name          = "url_shorten_api_gateway_tf"
  protocol_type = "HTTP"

  cors_configuration {
    allow_origins = ["*"]
    allow_methods = ["GET", "POST", "OPTIONS"]
    allow_headers = ["content-type"]
  }
}

resource "aws_apigatewayv2_integration" "post_url_lambda_integration" {
  api_id             = aws_apigatewayv2_api.url_shorten_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = aws_lambda_function.post_url_shorten.invoke_arn
}

resource "aws_apigatewayv2_route" "post_url_route" {
  api_id    = aws_apigatewayv2_api.url_shorten_api.id
  route_key = "POST /shorten"

  target = "integrations/${aws_apigatewayv2_integration.post_url_lambda_integration.id}"
}

resource "aws_apigatewayv2_integration" "redirect_url_lambda_integration" {
  api_id             = aws_apigatewayv2_api.url_shorten_api.id
  integration_type   = "AWS_PROXY"
  integration_method = "POST"
  integration_uri    = aws_lambda_function.redirect_url_shorten.invoke_arn
}

resource "aws_apigatewayv2_route" "redirect_url_route" {
  api_id    = aws_apigatewayv2_api.url_shorten_api.id
  route_key = "GET /{short_code}"

  target = "integrations/${aws_apigatewayv2_integration.redirect_url_lambda_integration.id}"
}

resource "aws_apigatewayv2_stage" "default" {
  api_id      = aws_apigatewayv2_api.url_shorten_api.id
  name        = "$default"
  auto_deploy = true
}

data "aws_acm_certificate" "certificate" {
  domain      = "api.rsxdev.co.in"
  statuses    = ["ISSUED"]
  most_recent = true
}

resource "aws_apigatewayv2_domain_name" "url_shorten_api_domain" {
  domain_name = "api.rsxdev.co.in"

  domain_name_configuration {
    certificate_arn = data.aws_acm_certificate.certificate.arn
    endpoint_type   = "REGIONAL"
    security_policy = "TLS_1_2"
  }
}

resource "aws_apigatewayv2_api_mapping" "url_shorten_api_mapping" {
  api_id      = aws_apigatewayv2_api.url_shorten_api.id
  domain_name = aws_apigatewayv2_domain_name.url_shorten_api_domain.id
  stage       = aws_apigatewayv2_stage.default.id
}