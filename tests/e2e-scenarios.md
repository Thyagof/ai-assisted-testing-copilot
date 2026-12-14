# Cenários de testes E2E

**Prioridade:** cobrir primeiro os fluxos críticos de compra e autenticação, seus resultados positivos e negativos e os limites definidos pelo produto. Manter no máximo 8 cenários por seção; não presumir limites que não estejam especificados.

## 1. Compra e consulta de pedido

### 1.1 Acessar a página e carregar o menu

**Dado** que a aplicação está disponível  
**Quando** a pessoa acessar a página inicial  
**Então** a página deve carregar sem erro, exibir o título e carregar os itens disponíveis no menu com seus controles de quantidade.  
**E** a validação deve usar os itens efetivamente carregados, sem depender de nomes nem de uma quantidade fixa de pizzas no catálogo.

### 1.2 Exibir carrinho vazio ao acessar

**Dado** que a pessoa inicia uma sessão nova na página inicial  
**Quando** a página e o menu terminarem de carregar  
**Então** o carrinho deve estar vazio, o total deve ser zero e o envio do pedido deve estar indisponível.

### 1.3 Incrementar a quantidade de uma pizza

**Dado** que uma pizza disponível está com quantidade zero  
**Quando** a pessoa acionar o controle de incrementar uma vez  
**Então** a quantidade deve passar para um, o carrinho deve mostrar essa pizza com quantidade um e o total deve ser um.

### 1.4 Decrementar uma quantidade positiva

**Dado** que uma pizza disponível está com quantidade maior que zero  
**Quando** a pessoa acionar o controle de decrementar uma vez  
**Então** a quantidade deve diminuir exatamente em um e o carrinho e o total devem refletir a quantidade atualizada.

### 1.5 Refletir as quantidades selecionadas no carrinho

**Dado** que a pessoa seleciona duas ou mais pizzas disponíveis com quantidades diferentes  
**Quando** o carrinho for atualizado  
**Então** cada linha deve mostrar o nome e a quantidade correspondente à pizza selecionada  
**E** o total deve ser a soma das quantidades, não apenas o número de tipos de pizza.

### 1.6 Enviar um pedido

**Dado** que o carrinho contém pelo menos uma pizza  
**Quando** a pessoa preencher o nome e enviar o pedido  
**Então** deve aparecer uma confirmação com o ID do pedido, o nome do cliente, os itens e o status inicial.

### 1.7 Consultar um pedido existente

**Dado** que um pedido foi criado e seu ID está disponível  
**Quando** a pessoa consultar esse ID  
**Então** os dados exibidos devem corresponder ao pedido criado.

## 2. Validações

### 2.1 Impedir envio com o carrinho vazio

**Dado** que o carrinho está vazio  
**Quando** a pessoa tentar enviar o pedido  
**Então** o envio deve estar indisponível ou ser rejeitado  
**E** nenhum pedido deve ser criado.

### 2.2 Impedir quantidade negativa

**Dado** que a quantidade de uma pizza está em zero  
**Quando** a pessoa tentar diminuí-la  
**Então** a quantidade deve permanecer em zero ou o controle de diminuir deve estar desabilitado  
**E** o total do carrinho não deve ficar negativo.

### 2.3 Respeitar o limite máximo de quantidade

**Dado** que o produto define um limite máximo para a quantidade de uma pizza e esse limite foi atingido  
**Quando** a pessoa tentar incrementar novamente  
**Então** a quantidade deve permanecer no limite ou o controle de incrementar deve estar desabilitado.  
**Observação:** se o produto não definir um limite máximo, este cenário não se aplica; não se deve inventar um limite apenas para o teste.

### 2.4 Remover o último item do carrinho

**Dado** que o carrinho contém um item  
**Quando** a pessoa remover esse item  
**Então** o carrinho deve voltar ao estado vazio, o total deve ser zero e o envio deve ficar indisponível.

### 2.5 Impedir envio sem nome

**Dado** que o carrinho contém pelo menos uma pizza e o nome do cliente está vazio  
**Quando** a pessoa tentar enviar o pedido  
**Então** o envio deve estar indisponível ou a aplicação deve informar que o nome é obrigatório  
**E** nenhum pedido deve ser criado.

### 2.6 Consultar um ID inexistente

**Dado** que a página de consulta de pedidos está aberta  
**Quando** a pessoa consultar um ID que não existe  
**Então** deve aparecer uma mensagem informando que o pedido não foi encontrado.

### 2.7 Consultar com o ID vazio

**Dado** que o campo de consulta de pedido está vazio  
**Quando** a pessoa tentar consultar  
**Então** a aplicação deve impedir a consulta ou informar que o ID é obrigatório  
**E** não deve exibir detalhes de outro pedido.

## 3. Autenticação da equipe

### 3.1 Rejeitar credenciais inválidas

**Dado** que a página de login está aberta  
**Quando** a pessoa enviar credenciais inválidas  
**Então** deve aparecer uma mensagem de erro e a pessoa deve permanecer na página de login.

### 3.2 Acessar a área protegida

**Dado** que a pessoa está na página de login  
**Quando** enviar credenciais válidas  
**Então** deve acessar a área protegida e visualizar o conteúdo destinado à equipe.

### 3.3 Encerrar a sessão

**Dado** que a pessoa está autenticada na área protegida  
**Quando** selecionar a opção de sair  
**Então** deve retornar à página de login e deixar de ter acesso autenticado.

### 3.4 Tentar acessar a área protegida sem autenticação

**Dado** que a pessoa não está autenticada  
**Quando** abrir diretamente a página protegida  
**Então** dados exclusivos da equipe não devem ser exibidos e deve haver uma opção para fazer login.

### 3.5 Rejeitar campos de login vazios

**Dado** que a pessoa está na página de login e os campos de credenciais estão vazios  
**Quando** tentar entrar  
**Então** o acesso deve ser impedido ou deve ser informada a obrigatoriedade dos campos  
**E** a pessoa deve permanecer sem autenticação.
