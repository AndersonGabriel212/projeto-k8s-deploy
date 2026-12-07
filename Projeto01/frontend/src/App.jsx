
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || '/api'

function App() {
  const [texto, setTexto] = useState('')
  const [mensagens, setMensagens] = useState([])
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  async function carregarMensagens() {
    try {
      const resposta = await fetch(`${API_URL}/mensagens`)

      if (!resposta.ok) {
        throw new Error('Erro ao consultar mensagens')
      }

      const dados = await resposta.json()
      setMensagens(dados)
      setErro('')
    } catch {
      setErro('Não foi possível carregar as mensagens.')
    }
  }

  async function enviarMensagem(evento) {
    evento.preventDefault()

    if (!texto.trim()) return

    setCarregando(true)
    setErro('')

    try {
      const resposta = await fetch(`${API_URL}/mensagens`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          texto: texto.trim()
        })
      })

      if (!resposta.ok) {
        throw new Error('Erro ao enviar mensagem')
      }

      setTexto('')
      await carregarMensagens()
    } catch {
      setErro('Não foi possível enviar a mensagem.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarMensagens()
  }, [])

  return (
    <main className="container">
      <h1>Mensagens Kubernetes</h1>

      <p>
        Aplicação React + Flask + PostgreSQL
      </p>

      <form onSubmit={enviarMensagem}>
        <input
          type="text"
          placeholder="Digite sua mensagem"
          value={texto}
          onChange={(evento) => setTexto(evento.target.value)}
          required
        />

        <button type="submit" disabled={carregando}>
          {carregando ? 'Enviando...' : 'Enviar'}
        </button>
      </form>

      {erro && <p className="erro">{erro}</p>}

      <h2>Mensagens cadastradas</h2>

      <button type="button" onClick={carregarMensagens}>
        Atualizar mensagens
      </button>

      <ul>
        {mensagens.map((mensagem) => (
          <li key={mensagem.id}>
            {mensagem.texto}
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
