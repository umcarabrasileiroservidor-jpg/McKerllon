// Dados de demonstração do Mc'Kerllon.
// Preços e horários de abertura são fictícios: servem só para a demo funcionar.
window.MCK = {
  currency: new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }),

  categories: [
    { id: "hamburgueres", label: "Hambúrgueres" },
    { id: "sobremesas", label: "Sobremesas" },
  ],

  products: [
    {
      id: "big-mac", cat: "hamburgueres", name: "Big Mac", img: "big.png", price: 29.9,
      tags: ["bovino", "clássico"],
      desc: "Dois hambúrgueres (100% carne bovina), alface americana, queijo sabor cheddar, molho especial, cebola, picles e pão com gergelim.",
      url: "https://www.mcdonalds.com.br/cardapio/sanduiches-de-carne-bovina/big-mac",
    },
    {
      id: "duplo-cheddar", cat: "hamburgueres", name: "Duplo Cheddar", img: "bigg.png", price: 27.9,
      tags: ["bovino", "cheddar"],
      desc: "Dois hambúrgueres (100% carne bovina), molho lácteo cremoso sabor cheddar, cebola ao molho shoyu e pão escuro com gergelim.",
      url: "https://www.mcdonalds.com.br/cardapio/sanduiches-de-carne-bovina/duplo-cheddar-mc-melt",
    },
    {
      id: "quarteirao", cat: "hamburgueres", name: "Quarteirão", img: "biggg.png", price: 31.9,
      tags: ["bovino", "clássico"],
      desc: "Dois hambúrgueres (100% carne bovina), mostarda, ketchup, cebola, queijo sabor cheddar e pão com gergelim.",
      url: "https://www.mcdonalds.com.br/cardapio/sanduiches-de-carne-bovina/duplo-quarterao",
    },
    {
      id: "top-sundae", cat: "sobremesas", name: "Top Sundae Chocolate", img: "TOP.png", price: 14.9,
      tags: ["chocolate", "gelado"],
      desc: "Bebida láctea sabor baunilha com uma supercamada de cobertura sabor chocolate e farofa de paçoca. O canudo completa a tentação.",
      url: "https://www.mcdonalds.com.br/cardapio/sobremesas/top-sundae-chocolate",
    },
    {
      id: "mcshake-kopenhagen", cat: "sobremesas", name: "McShake Kopenhagen", img: "KP.png", price: 19.9,
      tags: ["chocolate", "shake"],
      desc: "Deliciosamente cremoso. O McShake Chocolate Kopenhagen é feito com leite e batido na hora.",
      url: "https://www.mcdonalds.com.br/cardapio/sobremesas/mc-shake-kopenhagen",
    },
    {
      id: "mcflurry-morango", cat: "sobremesas", name: "McFlurry M&M's Morango", img: "FL.png", price: 17.9,
      tags: ["morango", "gelado"],
      desc: "Bebida láctea sabor baunilha, cobertura de morango e M&M's® chocolate ao leite.",
      url: "https://www.mcdonalds.com.br/cardapio/sobremesas/mc-flurry-m-and-ms-morango",
    },
  ],

  // Horários em minutos desde 00:00. close < open = fecha depois da meia-noite.
  stores: [
    { id: "agamenon", name: "Agamenon", lat: -8.05617, lng: -34.89998, open: 600, close: 120, h24: false },
    { id: "abdias", name: "Abdias", lat: -8.06086, lng: -34.90555, open: 0, close: 0, h24: true },
    { id: "boa-viagem", name: "Boa Viagem", lat: -8.11844, lng: -34.90657, open: 600, close: 0, h24: false },
  ],

  deliveryFee: 6.9,

  // Etapas do pedido simulado (segundos desde a criação).
  orderSteps: [
    { at: 0, label: "Pedido recebido" },
    { at: 30, label: "Preparando" },
    { at: 90, label: "Saiu para entrega" },
    { at: 180, label: "Entregue" },
  ],
};
