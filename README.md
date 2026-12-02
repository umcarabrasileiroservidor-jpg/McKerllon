# Mc'Kerllon

Demonstração de um site de delivery de hamburgueria, feito com HTML, CSS e JavaScript puro, sem framework, sem build e sem backend. Tudo roda no navegador e fica salvo em `localStorage`.

> Projeto de fã e de estudo, sem vínculo oficial com o McDonald's. Preços, horários de abertura e pedidos são fictícios.

## O que dá para fazer

- **Cardápio com busca e filtros:** busca sem acento ("quarteirao" acha "Quarteirão"), filtros por categoria que ficam na URL (`?cat=sobremesas`), preços e tags.
- **Carrinho:** adicionar, mudar quantidade, remover com "Desfazer". O contador fica no cabeçalho de todas as páginas e o carrinho continua lá depois de recarregar.
- **Checkout:** nome, endereço, restaurante (lojas fechadas ficam desativadas) e forma de pagamento, com validação e totais com taxa de entrega.
- **Meus pedidos:** histórico com acompanhamento simulado (recebido → preparando → saiu para entrega → entregue), "Pedir de novo" e "Compartilhar no WhatsApp" com o resumo do pedido.
- **Restaurantes:** status "Aberto / Fechado / Fecha em X min" calculado pelo relógio, e "Mostrar o mais perto de mim" com geolocalização e distância em km.
- **Cadastro:** salva o perfil, preenche o checkout sozinho, mostra "Olá, Nome" no cabeçalho e oferece adicionar o lanche preferido ao carrinho.
- **Momento Fofura:** galeria com foto ampliada.
- **Limpar dados da demo:** botão no rodapé para começar do zero.

## Páginas

| Página | Arquivo |
|---|---|
| Início | `index.html` |
| Cardápio | `Cardapio.html` |
| Restaurantes | `Restaurantes.html` |
| Mc'Channel | `channel.html` |
| Momento Fofura | `Fofura.html` |
| Cadastre-se | `formulario.html` |
| Meus pedidos | `pedidos.html` |

## Estrutura

```
assets/
  css/site.css   # sistema visual "Noite dourada" (tokens, layout, páginas)
  css/demo.css   # carrinho, checkout, pedidos, busca, toasts
  js/data.js     # produtos, preços, lojas, horários e etapas do pedido (edite aqui)
  js/site.js     # menu mobile, cabeçalho, revelar ao rolar, lightbox
  js/app.js      # carrinho, checkout, pedidos, cardápio, lojas, cadastro
  fonts/         # Big Shoulders Display + DM Sans (auto-hospedadas)
```

Para adicionar um produto, basta incluir um item em `products` dentro de `assets/js/data.js`.

## Rodando localmente

```bash
python -m http.server 5502
```

Depois abra `http://localhost:5502`. Por usar `localStorage`, a demo também funciona publicada no GitHub Pages.
