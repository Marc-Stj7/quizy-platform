output "resource_group" {
  description = "Groupe de ressources de l'application."
  value       = azurerm_resource_group.main.name
}

output "web_url" {
  description = "Adresse publique de l'application (avant domaine personnalisé)."
  value       = "https://${azurerm_container_app.web.ingress[0].fqdn}"
}

output "acr_login_server" {
  description = "Registre où pousser les images web et api."
  value       = azurerm_container_registry.main.login_server
}

output "key_vault_name" {
  description = "Coffre de secrets."
  value       = azurerm_key_vault.main.name
}

output "postgres_fqdn" {
  description = "Nom DNS privé du serveur PostgreSQL (résolu uniquement dans le VNet)."
  value       = azurerm_postgresql_flexible_server.main.fqdn
}
