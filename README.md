# Santa Teresinha

Site da Comunidade Católica Santa Teresinha, no bairro Ininga, em Teresina (PI). A versão publicada inclui avisos, agenda, localização e um painel de demonstração.

## Executar localmente

```bash
python3 -m http.server 8000 --directory dist
```

Abra http://localhost:8000. O painel demonstrativo guarda as alterações no navegador em que foi aberto.

## Publicar na Vercel

Use a predefinição **Other** e o diretório de saída `dist`. O site é estático e dispensa uma etapa de build.
