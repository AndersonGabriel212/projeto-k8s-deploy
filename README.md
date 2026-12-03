
# Projeto Kubernetes — React, Flask e PostgreSQL

Projeto de implantação de uma aplicação web full-stack em um cluster Kubernetes, utilizando React no frontend, Flask no backend e PostgreSQL como banco de dados.

## Tecnologias utilizadas

- React e Vite
- Python e Flask
- PostgreSQL 16
- Docker e Docker Hub
- Kubernetes com Kind
- NGINX Ingress Controller
- Helm

## Arquitetura

O NGINX Ingress encaminha as requisições:

- `/` para o frontend React.
- `/api/` para o backend Flask.

O backend comunica-se com o PostgreSQL por meio de um Service interno do Kubernetes.

## Estrutura do projeto

- `frontend/`: código React, Dockerfile e Deployment.
- `backend/`: API Flask, Dockerfile, ConfigMap e Deployment.
- `database/`: StatefulSet, Service e armazenamento persistente.
- `ingress/`: configuração das rotas HTTP.
- `namespaces.yaml`: namespaces da aplicação e do banco.

## Imagens Docker

- `anderson19995/frontend-react:v1`
- `anderson19995/backend-flask:v1`

## Implantação no Kubernetes

Pré-requisitos: cluster Kubernetes, kubectl e NGINX Ingress Controller instalado.

### 1. Criar os namespaces

```bash
kubectl apply -f namespaces.yaml
```

### 2. Configurar os Secrets

Copie `database/secret.example.yaml` para `database/secret.yaml`.

Copie `backend/secret.example.yaml` para `backend/secret.yaml`.

Substitua os valores de exemplo por uma senha segura e utilize a mesma senha nos dois arquivos.

### 3. Implantar o banco de dados

```bash
kubectl apply -f database/secret.yaml
kubectl apply -f database/pvc.yaml
kubectl apply -f database/statefulset.yaml
```

### 4. Implantar o backend

```bash
kubectl apply -f backend/configmap.yaml
kubectl apply -f backend/secret.yaml
kubectl apply -f backend/deployment.yaml
```

### 5. Implantar o frontend

```bash
kubectl apply -f frontend/deployment.yaml
```

### 6. Configurar o Ingress

```bash
kubectl apply -f ingress/ingress.yaml
```

### 7. Acessar a aplicação

Para testar localmente:

```bash
kubectl port-forward -n ingress-nginx service/ingress-nginx-controller 8080:80
```

Acesse `http://localhost:8080`.

## Testes realizados

- Execução de duas réplicas do frontend e backend.
- Comunicação entre React, Flask e PostgreSQL.
- Cadastro e consulta de mensagens.
- Roteamento HTTP pelo NGINX Ingress.
- Persistência dos dados após recriação do Pod PostgreSQL.

## Observações

O armazenamento persistente foi validado após a recriação do Pod, não após a exclusão completa do cluster Kind.

Os arquivos com credenciais reais não devem ser publicados no GitHub.
