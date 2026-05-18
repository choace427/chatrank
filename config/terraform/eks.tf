module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 19.0"

  cluster_name    = var.cluster_name
  cluster_version = var.kubernetes_version

  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets

  cluster_endpoint_public_access = true

  # We're not using managed node groups with Fargate
  eks_managed_node_group_defaults = {}
  eks_managed_node_groups = {}

  # Enable EKS Cluster CloudWatch Logging
  cluster_enabled_log_types = ["api", "audit", "authenticator", "controllerManager", "scheduler"]

  tags = var.tags
}

# Create Fargate profiles separately
module "fargate_profile_default" {
  source = "terraform-aws-modules/eks/aws//modules/fargate-profile"
  version = "~> 19.0"

  name         = "default"
  cluster_name = module.eks.cluster_name

  subnet_ids   = module.vpc.private_subnets
  selectors    = [
    {
      namespace = "default"
    },
    {
      namespace = "kube-system"
    }
  ]

  tags = var.tags
}

module "fargate_profile_scraper" {
  source = "terraform-aws-modules/eks/aws//modules/fargate-profile"
  version = "~> 19.0"

  name         = "scraper"
  cluster_name = module.eks.cluster_name

  subnet_ids   = module.vpc.private_subnets
  selectors    = [
    {
      namespace = "scraper"
    }
  ]

  tags = var.tags
}
