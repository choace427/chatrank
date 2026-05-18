output "cluster_endpoint" {
  description = "Endpoint for EKS control plane"
  value       = module.eks.cluster_endpoint
}

output "cluster_security_group_id" {
  description = "Security group ID attached to the EKS cluster"
  value       = module.eks.cluster_security_group_id
}

output "cluster_name" {
  description = "Kubernetes Cluster Name"
  value       = module.eks.cluster_name
}

output "region" {
  description = "AWS region"
  value       = var.region
}

output "vpc_id" {
  description = "VPC ID"
  value       = module.vpc.vpc_id
}

output "scraper_url" {
  description = "HTTPS URL for the scraper service"
  value       = "https://${aws_route53_record.scraper.name}"
}

output "scraper_http_url" {
  description = "HTTP URL for the scraper service (redirects to HTTPS)"
  value       = "http://${aws_route53_record.scraper.name}"
}

output "load_balancer_hostname" {
  description = "Hostname of the load balancer for the scraper service"
  value       = kubernetes_service.scraper.status.0.load_balancer.0.ingress.0.hostname
}
