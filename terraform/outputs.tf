output "api_url" {
  value = aws_apigatewayv2_stage.default.invoke_url
}

output "api_gateway_target_domain" {
  value = aws_apigatewayv2_domain_name.url_shorten_api_domain.domain_name_configuration[0].target_domain_name
}

output "dynamodb_table_arn" {
  value = aws_dynamodb_table.url_shorten_table.arn
}