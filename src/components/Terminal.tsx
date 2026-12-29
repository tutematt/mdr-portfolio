import type React from "react"

import { useState, useEffect, useRef } from "react"
import { portfolioData } from "../data/portfolio"
import "./Terminal.css"

interface TerminalProps {
  lang?: Lang
  autoExecuteHelp?: boolean
}

interface TerminalLine {
  type: "input" | "output" | "error"
  content: string
}

type Lang = "es" | "en"

const rule = "────────────────────────────────────────────────"

// Las salidas de la terminal se arman con los mismos datos que el resto de la página
// (src/data/portfolio.ts), así no quedan dos versiones distintas de tu experiencia o contacto.
function buildCommands(lang: Lang): Record<string, string> {
  const { profile, about, experiences, projects, skillCategories, contacts } = portfolioData
  const es = lang === "es"

  const experience = experiences
    .map((exp) => {
      const tech = exp.technologies.length > 0 ? `\n  → ${exp.technologies.join(", ")}` : ""
      return `[${exp.period[lang]}] ${exp.title[lang]} @ ${exp.company}${tech}`
    })
    .join("\n\n")

  const projectList = projects
    .map((project, i) => {
      const lines = [`${i + 1}. ${project.name[lang]}`]
      if (project.technologies.length > 0) lines.push(`   Tech: ${project.technologies.join(", ")}`)
      if (project.githubUrl) lines.push(`   GitHub: ${project.githubUrl}`)
      if (project.liveUrl) lines.push(`   Demo: ${project.liveUrl}`)
      return lines.join("\n")
    })
    .join("\n\n")

  const skills = skillCategories
    .map((cat) => `${cat.title[lang]}: ${cat.skills.map((s) => s.name).join(", ")}`)
    .join("\n")

  const contact = contacts.map((c) => `${c.icon} ${c.label[lang]}: ${c.value}`).join("\n")

  return {
    help: es
      ? `Comandos disponibles:
  about       - Información sobre mí
  experience  - Experiencia profesional
  projects    - Proyectos destacados
  skills      - Habilidades técnicas
  contact     - Información de contacto
  clear       - Limpiar terminal
  help        - Mostrar esta ayuda`
      : `Available commands:
  about       - Information about me
  experience  - Professional experience
  projects    - Featured projects
  skills      - Technical skills
  contact     - Contact information
  clear       - Clear terminal
  help        - Show this help`,
    about: `${profile.role[lang].trim()}\n${rule}\n${about[lang].intro}`,
    experience: `${es ? "Experiencia Profesional" : "Professional Experience"}\n${rule}\n${experience}`,
    projects: `${es ? "Proyectos Destacados" : "Featured Projects"}\n${rule}\n${projectList}`,
    skills: `${es ? "Habilidades Técnicas" : "Technical Skills"}\n${rule}\n${skills}`,
    contact: `${es ? "Contacto" : "Contact"}\n${rule}\n${contact}`,
  }
}

export default function Terminal({ lang = "es", autoExecuteHelp = false }: TerminalProps) {
  const [history, setHistory] = useState<TerminalLine[]>([
    {
      type: "output",
      content:
        lang === "es"
          ? '> Bienvenido al Portfolio Terminal\n> Escribe "help" para ver los comandos disponibles'
          : '> Welcome to Portfolio Terminal\n> Type "help" to see available commands',
    },
  ])
  const [currentInput, setCurrentInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const terminalEndRef = useRef<HTMLDivElement>(null)
  const terminalContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (terminalContainerRef.current && terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }
  }, [history])

  useEffect(() => {
    if (autoExecuteHelp) {
      setTimeout(() => {
        executeCommand("help")
      }, 500)
    }
  }, [])

  const typeWriter = (text: string, callback: () => void) => {
    setIsTyping(true)
    let index = 0
    const tempLine: TerminalLine = { type: "output", content: "" }

    setHistory((prev) => [...prev, tempLine])

    const interval = setInterval(() => {
      if (index < text.length) {
        tempLine.content += text[index]
        setHistory((prev) => [...prev.slice(0, -1), { ...tempLine }])
        index++
      } else {
        clearInterval(interval)
        setIsTyping(false)
        callback()
      }
    }, 10)
  }

  const executeCommand = (cmd: string) => {
    const command = cmd.toLowerCase().trim()
    const commandList = buildCommands(lang)

    setHistory((prev) => [...prev, { type: "input", content: `$ ${cmd}` }])

    if (command === "clear") {
      setHistory([])
      return
    }

    if (commandList[command]) {
      typeWriter(commandList[command], () => {})
    } else if (command === "") {
      return
    } else {
      setHistory((prev) => [
        ...prev,
        {
          type: "error",
          content:
            lang === "es"
              ? `Comando no reconocido: "${cmd}". Escribe "help" para ver los comandos disponibles.`
              : `Command not recognized: "${cmd}". Type "help" to see available commands.`,
        },
      ])
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (currentInput.trim() && !isTyping) {
      executeCommand(currentInput)
      setCurrentInput("")
    }
  }

  const handleCommandClick = (command: string) => {
    if (!isTyping) {
      executeCommand(command)
    }
  }

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: "smooth" })
    }
  }

  return (
    <div className="terminal-container">
      <div className="terminal-nav">
        <span className="terminal-nav-label">{lang === "es" ? "Accesos rápidos:" : "Quick access:"}</span>
        <div className="terminal-chips">
          <button className="terminal-chip" onClick={() => handleCommandClick("help")} disabled={isTyping}>
            <span className="chip-prompt">$</span> help
          </button>
          {["about", "experience", "projects", "skills", "contact"].map((cmd) => (
            <button key={cmd} className="terminal-chip" onClick={() => scrollToSection(cmd)}>
              <span className="chip-prompt">$</span> {cmd}
            </button>
          ))}
        </div>
      </div>

      <div className="terminal-window">
        <div className="terminal-header">
          <div className="terminal-buttons">
            <span className="terminal-button close"></span>
            <span className="terminal-button minimize"></span>
            <span className="terminal-button maximize"></span>
          </div>
          <div className="terminal-title">{lang === "es" ? "usuario@portfolio:~$" : "user@portfolio:~$"}</div>
        </div>

        <div className="terminal-body" ref={terminalContainerRef}>
          {history.map((line, index) => (
            <div key={index} className={`terminal-line terminal-line-${line.type}`}>
              <pre>{line.content}</pre>
            </div>
          ))}

          <form onSubmit={handleSubmit} className="terminal-input-form">
            <span className="terminal-prompt">{lang === "es" ? "usuario@portfolio:~$" : "user@portfolio:~$"}</span>
            <input
              ref={inputRef}
              type="text"
              className="terminal-input"
              value={currentInput}
              onChange={(e) => setCurrentInput(e.target.value)}
              disabled={isTyping}
              placeholder={lang === "es" ? "Escribe un comando..." : "Type a command..."}
              autoFocus
            />
            <span className="cursor"></span>
          </form>

          <div ref={terminalEndRef} />
        </div>
      </div>
    </div>
  )
}
