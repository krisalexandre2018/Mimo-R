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
- Fotos de brinquedos, galeria, recreação e carrossel de reformas usam moldura 4:3 e preenchimento centralizado para manter a grade uniforme; a foto de capa da página inicial continua em formato panorâmico.
- A página pública de categoria da loja mostrou nomes genéricos e fotos de produtos que não parecem brinquedos de locação. Por isso, esses preços não foram associados aos brinquedos.
- Não há depoimentos fictícios nesta versão.
- O formulário abre uma conversa no WhatsApp oficial; ele não envia os dados para um servidor.

## Wix Headless CMS
O catálogo lê os itens publicados da coleção `Brinquedos` usando o Wix JavaScript SDK. Os campos usados são `Title`, `Description`, `Image`, `Image Alt Text`, `categoria` e `valor`; se existir um campo numérico `ordem`, ele controla a sequência.

Os visitantes podem adicionar cada brinquedo uma vez ao carrinho de orçamento. A seleção fica salva no navegador e é enviada junto com nome, serviço, data, horário de início e término, local e mensagem para o WhatsApp; não há cobrança nem pagamento online.

### Fotos do processo de reforma
O carrossel da página `reformas.html` lê a coleção `Reformas` do Wix e troca a foto automaticamente a cada 5 segundos. Também oferece botões para avançar, voltar, escolher uma foto e pausar/retomar; pausa ao passar o mouse ou focar os controles e respeita a preferência do visitante por movimento reduzido.

Para cadastrar fotos:
1. No painel do Wix, abra **CMS / Gerenciador de conteúdo** e crie uma coleção de vários itens. Use `Reformas` como ID da coleção (não apenas como nome visível).
2. Use o campo padrão de título da coleção (`title`) para o título da foto e crie estes campos com estas chaves internas exatas: `image` (Imagem), `description` (Texto, legenda opcional), `ordem` (Número, opcional) e `imagem_alt` (Texto alternativo opcional). Os nomes exibidos podem ser em português; o que precisa corresponder é a chave interna.
3. Adicione um item por foto dos bastidores. Dê um título claro, envie a imagem, escreva uma legenda se desejar e numere `ordem` (1, 2, 3...) para controlar a sequência.
4. Publique os itens e configure a coleção para permitir leitura pública. Mantenha criação, edição e exclusão restritas à equipe.

As imagens sem `ordem` são exibidas na ordem devolvida pelo Wix; se todas tiverem `ordem`, o carrossel segue essa numeração. O limite carregado é de 100 itens. O conteúdo é lido publicamente no navegador; não inclua dados pessoais ou informações privadas nas legendas. Se a coleção estiver vazia, a página mostra uma mensagem informativa em vez de fotos de exemplo.

Configure o Client ID público do app em `.env.local`:

```env
VITE_WIX_CLIENT_ID=seu-client-id-publico
```

O arquivo `.env.local` não deve ser compartilhado. O Client ID é público para uso no navegador; não coloque Client Secrets, tokens administrativos ou chaves privadas em variáveis `VITE_*`.

Na coleção Wix, permita que todos visualizem o conteúdo e mantenha adicionar, atualizar e excluir restritos à equipe. Itens sem foto aparecem com o marcador “Foto em breve”.

