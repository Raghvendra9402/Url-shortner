resource "aws_dynamodb_table" "url_shorten_table" {
  name         = "url-shortner-table-tf"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "short_code"

  attribute {
    name = "short_code"
    type = "S"
  }

  attribute {
    name = "url"
    type = "S"
  }

  global_secondary_index {
    name            = "url"
    projection_type = "ALL"

    key_schema {
      attribute_name = "url"
      key_type       = "HASH"
    }
  }
}
