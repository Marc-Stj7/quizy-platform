# Cible cloud de la phase 3 (ADR-28). Schéma et contrôles : docs/security/architecture/ARCHITECTURE-AS-CODE.md §5
terraform {
  required_version = ">= 1.8.0"

  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.20"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # C-27 : l'état contient les secrets générés. Il est stocké dans un compte de stockage
  # à accès RBAC, configuré à l'initialisation (tofu init -backend-config=…).
  backend "azurerm" {}
}

provider "azurerm" {
  # L'abonnement est lu dans ARM_SUBSCRIPTION_ID (obligatoire avec azurerm 4.x).
  # En CI : authentification OIDC (ARM_USE_OIDC=true, ARM_CLIENT_ID, ARM_TENANT_ID), sans secret.
  features {
    key_vault {
      purge_soft_delete_on_destroy = false
    }
  }
}
