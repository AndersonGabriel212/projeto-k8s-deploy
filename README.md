# Projeto Kubernetes — React, Flask e PostgreSQL

Aluno : Anderson Gabriel Souza do Nascimento
Matrícula: 20241380008

Projeto de implantação de uma aplicação web full-stack utilizando Kubernetes, com frontend desenvolvido em React, backend em Python com Flask e banco de dados PostgreSQL.

A aplicação foi implantada em um cluster Kubernetes criado com Kind, utilizando containers Docker, NGINX Ingress para gerenciamento das requisições HTTP e armazenamento persistente para os dados do PostgreSQL.

## 1. Tecnologias utilizadas

- **React + Vite:** desenvolvimento do frontend.
- **Python + Flask:** desenvolvimento da API backend.
- **PostgreSQL 16:** gerenciamento do banco de dados.
- **Docker:** criação e execução das imagens.
- **Docker Hub:** armazenamento das imagens Docker.
- **Kubernetes:** orquestração dos containers.
- **Kind:** criação do cluster Kubernetes local.
- **NGINX Ingress Controller:** gerenciamento do acesso HTTP.
- **Helm:** gerenciamento da instalação do Ingress.
- **PersistentVolumeClaim (PVC):** armazenamento persistente dos dados.

## 2. Arquitetura do projeto

A aplicação utiliza dois namespaces:

- `aplicacao`: contém o frontend React e o backend Flask.
- `banco`: contém o PostgreSQL e seu armazenamento persistente.

O funcionamento ocorre da seguinte maneira:

1. O usuário acessa a aplicação pelo navegador.
2. O NGINX Ingress recebe as requisições HTTP.
3. As requisições para `/` são encaminhadas ao frontend React.
4. As requisições para `/api` são encaminhadas ao backend Flask.
5. O backend realiza a comunicação com o PostgreSQL por meio do Service interno do Kubernetes.
6. O PostgreSQL armazena os dados no volume persistente associado ao PVC.

### Imagens Docker utilizadas

As imagens utilizadas na implantação estão publicadas no Docker Hub:

- `anderson19995/frontend-react:v1`
- `anderson19995/backend-flask:v1`

## 3. Estrutura do projeto

```text
projeto-k8s-deploy/
│
├── Projeto01/
│   ├── backend/
│   │   ├── app.py
│   │   ├── Dockerfile
│   │   └── requirements.txt
│   │
│   └── frontend/
│       ├── Dockerfile
│       ├── package.json
│       ├── package-lock.json
│       ├── src/
│       └── public/
│
├── kubernetes/
│   ├── backend/
│   ├── database/
│   ├── frontend/
│   ├── ingress/
│   └── namespaces.yaml
│
├── assets/
├── .gitignore
└── README.md
```

## 4. Pré-requisitos

Antes de iniciar a implantação, é necessário possuir as seguintes ferramentas instaladas:

- Docker
- kubectl
- Kind
- Helm
- Git

Verifique as instalações utilizando:

```bash
docker --version
kubectl version --client
kind version
helm version
git --version
```

Também é necessário possuir acesso à internet para baixar as imagens Docker e os componentes do Kubernetes.

## 5. Obter o projeto

Clone o repositório do GitHub:

```bash
git clone https://github.com/AndersonGabriel212/projeto-k8s-deploy.git
```

Entre na pasta do projeto:

```bash
cd projeto-k8s-deploy
```

## 6. Criar o cluster Kubernetes

Crie o cluster local utilizando Kind:

```bash
kind create cluster --name projeto-k8s
```

Verifique se o cluster está funcionando:

```bash
kubectl cluster-info
```

Confira os nós disponíveis:

```bash
kubectl get nodes
```

O nó do cluster deverá apresentar o estado `Ready`.

## 7. Instalar o NGINX Ingress Controller

Adicione o repositório Helm do NGINX Ingress:

```bash
helm repo add ingress-nginx https://kubernetes.github.io/ingress-nginx
```

Atualize os repositórios:

```bash
helm repo update
```

Instale o NGINX Ingress Controller:

```bash
helm install ingress-nginx ingress-nginx/ingress-nginx \
  --namespace ingress-nginx \
  --create-namespace
```

Verifique a instalação:

```bash
kubectl get pods -n ingress-nginx
```

Aguarde o controlador ficar em estado `Running`.

## 8. Criar os namespaces

Aplique o arquivo responsável pela criação dos namespaces:

```bash
kubectl apply -f kubernetes/namespaces.yaml
```

Confira os namespaces:

```bash
kubectl get namespaces
```

Devem estar disponíveis:

- `aplicacao`
- `banco`

## 9. Configurar os Secrets

Os Secrets armazenam as credenciais utilizadas na comunicação entre o backend e o banco de dados.

Os arquivos com credenciais reais não são disponibilizados no GitHub. Por isso, é necessário criá-los a partir dos arquivos de exemplo.

### 9.1. Criar o Secret do PostgreSQL

Copie o arquivo de exemplo:

```bash
cp kubernetes/database/secret.example.yaml kubernetes/database/secret.yaml
```

Abra o arquivo:

```bash
nano kubernetes/database/secret.yaml
```

Substitua o valor de exemplo da variável `POSTGRES_PASSWORD` por uma senha segura.

Salve o arquivo.

### 9.2. Criar o Secret do backend

Copie o arquivo:

```bash
cp kubernetes/backend/secret.example.yaml kubernetes/backend/secret.yaml
```

Abra o arquivo:

```bash
nano kubernetes/backend/secret.yaml
```

Substitua o valor de `DB_PASSWORD` pela mesma senha configurada no PostgreSQL.

Salve o arquivo.

**Importante:** a senha utilizada em `POSTGRES_PASSWORD` e `DB_PASSWORD` deve ser exatamente a mesma, garantindo a autenticação do backend no banco de dados.

Os arquivos `secret.yaml` são ignorados pelo Git e não devem ser publicados no repositório.

## 10. Implantar o banco de dados PostgreSQL

Primeiro, aplique o Secret:

```bash
kubectl apply -f kubernetes/database/secret.yaml
```

Crie o armazenamento persistente:

```bash
kubectl apply -f kubernetes/database/pvc.yaml
```

Aplique o ConfigMap responsável pela inicialização do banco e criação da tabela:

```bash
kubectl apply -f kubernetes/database/init-configmap.yaml
```

Implante o PostgreSQL:

```bash
kubectl apply -f kubernetes/database/statefulset.yaml
```

Verifique o Pod:

```bash
kubectl get pods -n banco
```

Verifique o PVC:

```bash
kubectl get pvc -n banco
```

O PostgreSQL deverá apresentar:

- Pod `postgres-0` em estado `Running`.
- PVC `postgres-pvc` em estado `Bound`.

O banco utiliza a imagem `postgres:16` e disponibiliza o serviço interno na porta `5432`.

O arquivo `kubernetes/database/init.sql` contém o comando responsável pela criação da tabela `mensagens`.

## 11. Implantar o backend Flask

Aplique o ConfigMap do backend:

```bash
kubectl apply -f kubernetes/backend/configmap.yaml
```

Aplique o Secret:

```bash
kubectl apply -f kubernetes/backend/secret.yaml
```

Implante o backend:

```bash
kubectl apply -f kubernetes/backend/deployment.yaml
```

Verifique os Pods:

```bash
kubectl get pods -n aplicacao
```

O backend utiliza a imagem:

```text
anderson19995/backend-flask:v1
```

O Deployment está configurado com duas réplicas e disponibiliza a API na porta `5000`.

## 12. Implantar o frontend React

Aplique o Deployment do frontend:

```bash
kubectl apply -f kubernetes/frontend/deployment.yaml
```

Verifique os Pods:

```bash
kubectl get pods -n aplicacao
```

O frontend utiliza a imagem:

```text
anderson19995/frontend-react:v1
```

O Deployment está configurado com duas réplicas e disponibiliza a aplicação na porta `80`.

### 12.1. Construir e publicar as imagens Docker

Caso seja necessário reconstruir as imagens da aplicação, execute os comandos a partir da raiz do repositório.

**Construir a imagem do backend:**

```bash
docker build -t anderson19995/backend-flask:v1 Projeto01/backend
```

**Construir a imagem do frontend:**

```bash
docker build -t anderson19995/frontend-react:v1 Projeto01/frontend
```

**Enviar as imagens para o Docker Hub:**

```bash
docker push anderson19995/backend-flask:v1
docker push anderson19995/frontend-react:v1
```

Para realizar o envio, é necessário estar autenticado no Docker Hub por meio do comando `docker login`.

As imagens publicadas são utilizadas pelos Deployments do Kubernetes nos respectivos namespaces.

## 13. Configurar o Ingress

Com o frontend e o backend implantados, aplique o arquivo de configuração do Ingress:

```bash
kubectl apply -f kubernetes/ingress/ingress.yaml
```

Verifique a configuração:

```bash
kubectl get ingress -n aplicacao
```

O roteamento HTTP está configurado da seguinte maneira:

| Caminho | Destino |
|---|---|
| `/` | Frontend React |
| `/api` | Backend Flask |

O NGINX Ingress encaminha as requisições para os Services internos do Kubernetes.

## 14. Verificar a implantação completa

Confira os Pods dos dois namespaces:

```bash
kubectl get pods -n aplicacao
kubectl get pods -n banco
```

Confira os Services:

```bash
kubectl get services -n aplicacao
kubectl get services -n banco
```

Confira o Ingress:

```bash
kubectl get ingress -n aplicacao
```

Os componentes devem estar funcionando normalmente antes de realizar os testes de acesso.

## 15. Acessar a aplicação pelo navegador

Para acessar a aplicação localmente, utilize o encaminhamento de porta do NGINX Ingress Controller.

Execute:

```bash
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8080:80
```

Mantenha esse terminal aberto enquanto estiver utilizando a aplicação.

Abra o navegador e acesse:

```text
http://localhost:8080
```

A interface React deverá ser apresentada.

O frontend utiliza o Ingress para encaminhar as requisições da API Flask, sem necessidade de acessar diretamente os Pods.

## 16. Verificar a persistência dos dados

O PostgreSQL utiliza um PersistentVolumeClaim de 2 GiB para armazenar os dados.

Para consultar as mensagens cadastradas, execute:

```bash
kubectl exec -n banco postgres-0 -- \
psql -U postgres -d mensagens -c "SELECT * FROM mensagens;"
```

O resultado deverá apresentar os registros existentes na tabela `mensagens`.

Para validar a persistência, exclua somente o Pod do PostgreSQL:

```bash
kubectl delete pod postgres-0 -n banco
```

O StatefulSet criará automaticamente um novo Pod.

Aguarde a inicialização:

```bash
kubectl get pods -n banco
```

Quando o Pod estiver em estado `Running`, consulte novamente os registros:

```bash
kubectl exec -n banco postgres-0 -- \
psql -U postgres -d mensagens -c "SELECT * FROM mensagens;"
```

Os dados deverão continuar disponíveis após a recriação do Pod, demonstrando o funcionamento do armazenamento persistente.

**Observação:** a persistência foi validada após a recriação do Pod PostgreSQL. Não foi validada após a exclusão completa do cluster Kind.

## 17. Limpeza do ambiente

Caso seja necessário remover os recursos implantados, utilize:

```bash
kubectl delete namespace aplicacao banco
```

Para remover o NGINX Ingress Controller instalado pelo Helm:

```bash
helm uninstall ingress-nginx -n ingress-nginx
```

Para excluir o namespace do Ingress:

```bash
kubectl delete namespace ingress-nginx
```

Para excluir completamente o cluster Kind:

```bash
kind delete cluster --name projeto-k8s
```

**Atenção:** a remoção do cluster ou dos recursos de armazenamento pode ocasionar a perda dos dados armazenados. Faça isso somente quando não precisar mais dos dados do ambiente.

## 18. Testes realizados

Durante a implementação, foram realizados os seguintes testes:

- Inicialização do cluster Kubernetes com Kind.
- Implantação dos namespaces da aplicação e do banco.
- Execução dos Pods do frontend React e backend Flask.
- Implantação do PostgreSQL por meio de StatefulSet.
- Comunicação entre frontend, backend e banco de dados.
- Cadastro e consulta de mensagens.
- Encaminhamento de requisições HTTP pelo NGINX Ingress.
- Verificação do armazenamento persistente por meio de PVC.
- Recriação do Pod PostgreSQL e confirmação da preservação dos registros.
- Publicação das imagens Docker no Docker Hub.
- Versionamento e publicação dos arquivos do projeto no GitHub.

## 19. Repositórios e imagens

**GitHub:**

https://github.com/AndersonGabriel212/projeto-k8s-deploy

**Docker Hub:**

- https://hub.docker.com/r/anderson19995/frontend-react
- https://hub.docker.com/r/anderson19995/backend-flask

