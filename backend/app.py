import os
import psycopg2
from flask import Flask, request, jsonify

app = Flask(__name__)

def conectar_banco():
    return psycopg2.connect(
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432"),
        dbname=os.getenv("DB_NAME", "mensagens"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "")
    )

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "online"})

@app.route("/api/mensagens", methods=["GET"])
def listar_mensagens():
    try:
        with conectar_banco() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    "SELECT id, texto FROM mensagens ORDER BY id"
                )
                dados = cursor.fetchall()

        return jsonify([
            {"id": item[0], "texto": item[1]}
            for item in dados
        ])

    except Exception as erro:
        app.logger.error("Erro ao consultar mensagens: %s", erro)
        return jsonify({"erro": "Falha ao consultar mensagens"}), 500

@app.route("/api/mensagens", methods=["POST"])
def adicionar_mensagem():
    dados = request.get_json(silent=True) or {}
    texto = dados.get("texto")

    if not isinstance(texto, str) or not texto.strip():
        return jsonify({"erro": "Mensagem inválida"}), 400

    try:
        with conectar_banco() as conexao:
            with conexao.cursor() as cursor:
                cursor.execute(
                    "INSERT INTO mensagens (texto) VALUES (%s) RETURNING id",
                    (texto.strip(),)
                )
                novo_id = cursor.fetchone()[0]

        return jsonify({
            "id": novo_id,
            "texto": texto.strip()
        }), 201

    except Exception as erro:
        app.logger.error("Erro ao salvar mensagem: %s", erro)
        return jsonify({"erro": "Falha ao salvar mensagem"}), 500

if __name__ == "__main__":
    app.run(
        host=os.getenv("API_HOST", "0.0.0.0"),
        port=int(os.getenv("API_PORT", "5000"))
    )
