variable "project" {
  description = "Nom court du projet, utilisé dans le nom des ressources."
  type        = string
  default     = "quizy"

  validation {
    condition     = can(regex("^[a-z][a-z0-9]{2,9}$", var.project))
    error_message = "3 à 10 caractères : lettres minuscules et chiffres, en commençant par une lettre."
  }
}

variable "environment" {
  description = "Environnement : prod ou recette."
  type        = string
  default     = "prod"

  validation {
    condition     = contains(["prod", "recette"], var.environment)
    error_message = "Valeurs autorisées : prod, recette."
  }
}

variable "location" {
  description = "Région Azure."
  type        = string
  default     = "francecentral"
}

variable "web_image" {
  description = "Image du conteneur web dans le registre, ex. acrquizyprodxxxx.azurecr.io/quizy/web:2.0.0"
  type        = string
}

variable "api_image" {
  description = "Image du conteneur API dans le registre, ex. acrquizyprodxxxx.azurecr.io/quizy/api:2.0.0"
  type        = string
}

variable "public_origin" {
  description = "Origine publique de l'application (domaine personnalisé), utilisée par la protection CSRF de l'API."
  type        = string
  default     = "https://quiz.etablissement.example"
}

variable "postgres_sku" {
  description = "Taille du serveur PostgreSQL (B_Standard_B1ms convient à un établissement)."
  type        = string
  default     = "B_Standard_B1ms"
}

variable "tags" {
  description = "Étiquettes ajoutées à toutes les ressources."
  type        = map(string)
  default     = {}
}
