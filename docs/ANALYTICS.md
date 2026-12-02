# Métricas de navegação

O Portifólio envia eventos para o endpoint `/api/analytics/events` da aplicação Articles. A configuração de produção padrão é `https://tiagocosmai-articles.vercel.app`; para desenvolvimento ou outra instância, defina `VITE_ANALYTICS_API_ORIGIN` antes de iniciar o Vite ou gerar o site estático.

O workflow do GitHub Pages pode usar esse padrão sem um segredo ou token. O Articles precisa estar publicado e aceitar a origem `https://tiagocosmai.github.io` em `ANALYTICS_ALLOWED_ORIGINS` antes de receber os eventos.

Uma sessão aleatória, limitada à aba do navegador, agrupa a navegação do Portifólio e do blog incorporado. Ela não usa o identificador de autenticação/comentários. O site registra páginas, cliques estruturais, faixas de rolagem, início bem-sucedido do fluxo de PDF do currículo e localização aproximada quando a pessoa aciona o controle e concede permissão. O navegador não confirma que o arquivo PDF foi salvo.

Coordenadas geográficas são arredondadas para uma casa decimal no navegador antes do envio. O site não envia endereço IP, user-agent, texto clicado, valores de formulário, nem conteúdo do currículo. A coleta é best-effort; uma falha no Articles não bloqueia a navegação ou a geração de PDF.

Veja também a documentação operacional do [Articles](https://github.com/tiagocosmai/articles/blob/master/docs/ANALYTICS.md), incluindo migration do Neon, retenção e expurgo manual.
