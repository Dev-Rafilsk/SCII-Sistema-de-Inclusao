from flask import Flask, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv

app = Flask(__name__)
CORS(app)

fila_de_pacientes = [
    {
        "nomeCompleto": "Rafael da Conceição Silva Guimaraes",
        "nomeSocial": "Rafael Guimarães",
        "local": "Sala de atendimento 1",
        "medico": "Dr. Carlos Eduardo",
        "deficienteAuditivo": True
    },
    {
        "nomeCompleto": "Èlen de Araújo",
        "nomeSocial": None,
        "local": "Sala de Espera 2",
        "medico": "Dra. Ana Pereira",
        "deficienteAuditivo": False
    },
    {
        "nomeCompleto": "Cecilia de Souza Oliveira",
        "nomeSocial": "Pedro Oliveira",
        "local": "Sala de Espera 7",
        "medico": "Dr. Lucas Almeida",
        "deficienteAuditivo": True
    }
]

@app.route('/proximo-paciente', methods=['GET'])
def proximo_paciente():
    if len(fila_de_pacientes) > 0:
        return jsonify(fila_de_pacientes.pop(0)), 200   
    return jsonify({"message": "Fila vazia"}), 404
    
if __name__ == '__main__':
    app.run(debug=True, port=5000)