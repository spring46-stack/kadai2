.PHONY: deploy

deploy:
	npm run build
	npx --yes firebase-tools deploy --only hosting
