# Get the Route53 zone for the domain
data "aws_route53_zone" "main" {
  name = "${var.scraper_subdomain}.${var.domain_name}"
  private_zone = false
}

# Create ACM certificate for the subdomain
resource "aws_acm_certificate" "scraper" {
  domain_name       = "${var.scraper_subdomain}.${var.domain_name}"
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = var.tags
}

# Create DNS validation records for the certificate
resource "aws_route53_record" "cert_validation" {
  for_each = {
    for dvo in aws_acm_certificate.scraper.domain_validation_options : dvo.domain_name => {
      name   = dvo.resource_record_name
      record = dvo.resource_record_value
      type   = dvo.resource_record_type
    }
  }

  allow_overwrite = true
  name            = each.value.name
  records         = [each.value.record]
  ttl             = 60
  type            = each.value.type
  zone_id         = data.aws_route53_zone.main.zone_id
}

# Certificate validation
resource "aws_acm_certificate_validation" "scraper" {
  certificate_arn         = aws_acm_certificate.scraper.arn
  validation_record_fqdns = [for record in aws_route53_record.cert_validation : record.fqdn]
}

# Create Route53 record for the service
resource "aws_route53_record" "scraper" {
  zone_id = data.aws_route53_zone.main.zone_id
  name    = "${var.scraper_subdomain}.${var.domain_name}"
  type    = "A"

  alias {
    name                   = kubernetes_service.scraper.status.0.load_balancer.0.ingress.0.hostname
    zone_id                = data.aws_elb_hosted_zone_id.main.id
    evaluate_target_health = true
  }

  depends_on = [kubernetes_service.scraper]
}

# Get the ELB hosted zone ID
data "aws_elb_hosted_zone_id" "main" {}
