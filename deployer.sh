#!/usr/bin/env bash
# Met le portfolio en ligne sur GitHub Pages.
#   Première fois :  bash deployer.sh               (adresse courte : https://COMPTE.github.io/)
#               ou : bash deployer.sh portfolio     (adresse : https://COMPTE.github.io/portfolio/)
#   Mise à jour   :  bash deployer.sh
set -euo pipefail
cd "$(dirname "$0")"

# Nom et e-mail inscrits dans l'historique Git (visibles publiquement)
NOM="Ornela Awaga"
EMAIL="ornelaawaga@gmail.com"
export GIT_AUTHOR_NAME="$NOM" GIT_AUTHOR_EMAIL="$EMAIL"
export GIT_COMMITTER_NAME="$NOM" GIT_COMMITTER_EMAIL="$EMAIL"

command -v git >/dev/null || { echo "git n'est pas installé : https://git-scm.com"; exit 1; }
command -v gh  >/dev/null || { echo "GitHub CLI n'est pas installé : https://cli.github.com"; exit 1; }
gh auth status >/dev/null 2>&1 || { echo "Connectez-vous d'abord avec : gh auth login -s workflow"; exit 1; }

pousser() { git -c credential.helper= -c credential.helper='!gh auth git-credential' push -u origin main; }

[ -d .git ] || git init -q -b main
git config user.name "$NOM"      # pour ce dossier seulement
git config user.email "$EMAIL"
git add -A
git diff --cached --quiet || git commit -q -m "Mise à jour du portfolio"

if git remote get-url origin >/dev/null 2>&1; then
  pousser
  echo "Envoyé. Le site sera à jour dans une à deux minutes."
  exit 0
fi

compte="$(gh api user -q .login)"
minuscule() { echo "$1" | tr '[:upper:]' '[:lower:]'; }
racine="$(minuscule "$compte").github.io"
nom="${1:-$racine}"
if [ "$(minuscule "$nom")" = "$racine" ]; then
  adresse="https://$racine/"
else
  case "$nom" in *.github.io)
    echo "Pour le compte $compte, le dépôt doit s'appeler $racine (et non $nom)."
    echo "Vérifiez le compte connecté avec : gh auth status"; exit 1;;
  esac
  adresse="https://$racine/$nom/"
fi
echo "Compte GitHub utilisé : $compte (ce nom sera visible dans l'adresse du site)"
echo "Auteur dans l'historique : $NOM <$EMAIL>"
echo "Pour un autre compte : répondre n, puis lancer  gh auth login -s workflow"
echo "Un dépôt PUBLIC va être créé : https://github.com/$compte/$nom"
echo "Adresse du site : $adresse"
read -r -p "Continuer ? (o/n) " reponse
[ "$reponse" = "o" ] || { echo "Annulé, rien n'a été envoyé."; exit 0; }

gh repo create "$compte/$nom" --public
git remote add origin "https://github.com/$compte/$nom.git"
pousser

# Active GitHub Pages, puis relance la publication (la première a pu partir trop tôt)
if gh api -X POST "repos/$compte/$nom/pages" -f build_type=workflow >/dev/null 2>&1 ||
   gh api -X PUT "repos/$compte/$nom/pages" -f build_type=workflow >/dev/null 2>&1; then
  sleep 5
  gh workflow run pages.yml --repo "$compte/$nom" --ref main || true
else
  echo "À faire à la main : Settings > Pages > Source > GitHub Actions, puis Actions > Publier le site > Run workflow."
fi

echo
echo "Terminé. Dans une à deux minutes, le site sera ici :"
echo "$adresse"
