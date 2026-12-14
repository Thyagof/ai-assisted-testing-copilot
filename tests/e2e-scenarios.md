# Cenários de testes E2E

## 1. Compra e consulta de pedido

### 1.1 Montar carrinho com diferentes quantidades

**Dado** que a página inicial está aberta e o carrinho está vazio  
**Quando** a pessoa adicionar pizzas e ajustar suas quantidades  
**Então** as quantidades de cada pizza e o total de itens devem corresponder às seleções.

### 1.2 Enviar um pedido

**Dado** que o carrinho contém pelo menos uma pizza  
**Quando** a pessoa preencher o nome e enviar o pedido  
**Então** deve aparecer uma confirmação com o ID do pedido, o nome do cliente, os itens e o status inicial.

### 1.3 Consultar um pedido existente

**Dado** que um pedido foi criado e seu ID está disponível  
**Quando** a pessoa consultar esse ID  
**Então** os dados exibidos devem corresponder ao pedido criado.

## 2. Validações

### 2.1 Impedir envio com o carrinho vazio

**Dado** que o carrinho está vazio  
**Quando** a pessoa abrir a página inicial  
**Então** o envio do pedido deve estar indisponível.

### 2.2 Impedir quantidade negativa

**Dado** que a quantidade de uma pizza está em zero  
**Quando** a pessoa tentar diminuí-la  
**Então** a quantidade deve permanecer em zero ou o controle de diminuir deve estar desabilitado.

### 2.3 Remover o último item do carrinho

**Dado** que o carrinho contém um item  
**Quando** a pessoa remover esse item  
**Então** o carrinho deve voltar ao estado vazio, o total deve ser zero e o envio deve ficar indisponível.

### 2.4 Impedir envio sem nome

**Dado** que o carrinho contém pelo menos uma pizza e o nome do cliente está vazio  
**Quando** a pessoa tentar enviar o pedido  
**Então** o envio deve estar indisponível ou a aplicação deve informar que o nome é obrigatório.

### 2.5 Consultar um ID inexistente

**Dado** que a página de consulta de pedidos está aberta  
**Quando** a pessoa consultar um ID que não existe  
**Então** deve aparecer uma mensagem informando que o pedido não foi encontrado.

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
