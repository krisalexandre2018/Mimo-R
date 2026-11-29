# Mimo Recreações — frontend multipágina

Frontend próprio da Mimo Recreações com HTML, CSS, JavaScript e Vite. O conteúdo desta versão foi limitado às informações e imagens já publicadas no site atual.

## Páginas incluídas
- `index.html` — Início
- `brinquedos.html` — Locação de brinquedos e consulta de disponibilidade
- `recreacao.html` — Serviços de recreação
- `reformas.html` — Reformas de infláveis
- `galeria.html` — Galeria de eventos
- `contato.html` — Formulário que prepara mensagem para WhatsApp

## Rodar no Windows (PowerShell)
1. Instale Node.js LTS.
2. Extraia o ZIP e abra a pasta `mimo-recreacoes-multipaginas` no VS Code.
3. Abra o terminal do VS Code e execute:

```powershell
npm.cmd install
npm.cmd run dev
```

4. Abra o endereço local exibido pelo Vite.

## Testar build de produção

```powershell
npm.cmd run build
npm.cmd run preview
```

A pasta `dist` será criada com os arquivos estáticos do site.

## Conteúdo atual
- Contato, região atendida, serviços, formas de pagamento e tempo de mercado refletem as informações do site Wix atual.
- As fotos de brinquedos vêm da galeria pública atual do Wix; os valores aparecem como “sob consulta”.
- A página pública de categoria da loja mostrou nomes genéricos e fotos de produtos que não parecem brinquedos de locação. Por isso, esses preços não foram associados aos brinquedos.
- Não há depoimentos fictícios nesta versão.
- O formulário abre uma conversa no WhatsApp oficial; ele não envia os dados para um servidor.

## Wix Headless CMS
O catálogo lê os itens publicados da coleção `Brinquedos` usando o Wix JavaScript SDK. Os campos usados são `Title`, `Description`, `Image`, `Image Alt Text`, `categoria` e `valor`; se existir um campo numérico `ordem`, ele controla a sequência.

Os visitantes podem adicionar cada brinquedo uma vez ao carrinho de orçamento. A seleção fica salva no navegador e é enviada junto com nome, serviço, data, horário de início e término, local e mensagem para o WhatsApp; não há cobrança nem pagamento online.

Configure o Client ID público do app em `.env.local`:

```env
VITE_WIX_CLIENT_ID=seu-client-id-publico
```

O arquivo `.env.local` não deve ser compartilhado. O Client ID é público para uso no navegador; não coloque Client Secrets, tokens administrativos ou chaves privadas em variáveis `VITE_*`.

Na coleção Wix, permita que todos visualizem o conteúdo e mantenha adicionar, atualizar e excluir restritos à equipe. Itens sem foto aparecem com o marcador “Foto em breve”.

