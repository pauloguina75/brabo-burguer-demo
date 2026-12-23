# Brabo Burguer — app demonstrativo (PWA)

Protótipo navegável de pedidos para o Brabo Burguer (Ariquemes–RO). Feito em React + Vite, mobile-first e instalável como PWA. **Tudo é simulado**: nenhum pedido, nome, WhatsApp ou endereço sai do aparelho, e não há cobrança, Pix real nem mensagem de WhatsApp.

Os documentos em `Siga os documentos/` são a fonte de verdade. O cardápio (nomes, categorias, descrições, preços, molhos, adicionais e disponibilidade) foi importado do cardápio público do Brabo Burguer no WhatsMenu, consultado em 23/12/2026.

## Rodar localmente

```powershell
npm.cmd install
npm.cmd run dev
```

Abra o endereço mostrado no terminal (padrão: http://localhost:5173).

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm.cmd test` | testes de cálculo, validação e busca (Vitest) |
| `npm.cmd run build` | gera a versão final em `dist/` |
| `npm.cmd run preview` | serve o `dist/` localmente |
| `npm.cmd run images` | regenera as cópias otimizadas das fotos (`Assets/` → `public/assets/`) |

## Publicar

Publicado no GitHub Pages a partir da branch `gh-pages`, que contém só a versão gerada (`dist/`). Para atualizar: `npm.cmd test`, `npm.cmd run build` e envie o conteúdo de `dist/` para a branch `gh-pages`. O `dist/` é estático (rotas com `#`, caminhos relativos) e também funciona em qualquer outra hospedagem HTTPS. A página tem `noindex` para não aparecer em buscas: é uma demonstração, não o site oficial.

## O que é real e o que é demonstrativo

- **Do cardápio real (WhatsMenu):** produtos, preços, descrições, molhos (até 2; molho cheddar + R$ 7), adicionais, paçoca, bebidas e itens indisponíveis. Por isso, o exemplo C da especificação dá **R$ 118,00** (bacon real a R$ 4,00) em vez de R$ 120,00.
- **Demonstrativo:**
  - taxa de entrega de R$ 8,00 e prazo de 25–40 min;
  - cupom `BRABO10` (10% nos produtos);
  - número `DEMO-xxxx`;
  - status do pedido;
  - lista de bairros, que não representa área de entrega.
- **Fotos:** imagens ilustrativas (lanches, porções, bebidas, molhos e adicionais), em cópias otimizadas em `public/assets/`. Os originais não estão neste repositório. A logo é a do perfil público do Brabo Burguer no WhatsMenu.

## Dados no aparelho

- **Sacola, cupom e histórico de pedidos:** ficam no `localStorage`, com prefixo `brabo.demo.v1.`.
- **Nome, WhatsApp e endereços:** só são gravados quando o usuário marca "Salvar meus dados neste dispositivo", que começa desmarcado.
- **Rascunho do checkout:** fica no `sessionStorage` e sobrevive a um recarregamento da página.
- **Apagar tudo:** Perfil › "Apagar dados da demonstração".

## Estrutura

```
src/
  data/        catálogo, bairros, configuração da demo, mapa de fotos
  lib/         dinheiro (centavos), validações, busca, regras da sacola + testes
  state/       contextos de sacola, checkout e perfil
  components/  layout, controles, cards, opções de produto, resumo, endereço
  pages/       13 telas (Início, Cardápio, Produto, Sacola, Checkout, Confirmação, Pedidos…)
  styles/      tokens do design system, base, componentes e páginas
```
