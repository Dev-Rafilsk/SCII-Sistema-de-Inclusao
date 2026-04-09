setInterval(() => {
    document.getElementById('relogio').innerText = new Date().toLocaleTimeString('pt-BR');
}, 1000);

let pacienteAtualGlobal = null;
let primeiraChamadaVlibras = true;

function mascararNome(nome) {
    const conectivos = ['da', 'de', 'do', 'das', 'dos'];
    const partes = nome.trim().split(/\s+/).filter(p => !conectivos.includes(p.toLowerCase()));
    if (partes.length === 1) return partes[0];
    const iniciais = partes.slice(1).map(p => p[0].toUpperCase() + '.').join(' ');
    return `${partes[0]} ${iniciais}`;
}

function formatarNomeHistorico(nome) {
    const conectivos = ['da', 'de', 'do', 'das', 'dos'];
    const partes = nome.trim().split(/\s+/).filter(p => !conectivos.includes(p.toLowerCase()));

    if (partes.length === 1) return partes[0];
    if (partes.length === 2) return `${partes[0]} ${partes[1]}`;

    const primeiroNome = partes[0];
    const ultimoNome = partes[partes.length - 1];

    const nomesMeio = partes.slice(1, -1);
    const iniciaisMeio = nomesMeio.map(p => p[0].toUpperCase() + '.').join(' ');

    return `${primeiroNome} ${iniciaisMeio} ${ultimoNome}`;
}

function atualizarHistorico(pacienteAnterior) {
    if (!pacienteAnterior) return;

    const lista = document.getElementById('listaHistorico');
    const nomeFormatado = formatarNomeHistorico(pacienteAnterior.nomeSocial || pacienteAnterior.nomeCompleto);
    const horaAtual = new Date().toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'});
    
    const li = document.createElement('li');
    li.className = `historico-item ${pacienteAnterior.deficienteAuditivo ? 'surdo' : ''}`;
    li.innerHTML = `
        <span class="historico-nome">${nomeFormatado}</span>
        <span class="historico-detalhes">${horaAtual} - ${pacienteAnterior.local}</span>`;

    lista.insertBefore(li, lista.firstChild);
    
    if (lista.children.length > 3) {
        lista.removeChild(lista.lastChild);
    }
}

function chamarPaciente(paciente) {
    if (pacienteAtualGlobal) {
        atualizarHistorico(pacienteAtualGlobal);
    }
    pacienteAtualGlobal = paciente;

    const nomeAuditivo = paciente.nomeSocial ? paciente.nomeSocial : paciente.nomeCompleto;
    const nomeVisual = mascararNome(nomeAuditivo);

    document.getElementById('nomeExibicao').innerText = nomeVisual;
    document.getElementById('localAtendimento').innerText = paciente.local;
    document.getElementById('especialista').innerText = `Médico(a): ${paciente.medico}`;
    
    const marcador = document.getElementById('marcadorSurdez');
    marcador.style.display = paciente.deficienteAuditivo ? 'inline-block' : 'none';

    const card = document.getElementById('cardPrincipal');
    card.classList.remove('nova-chamada');
    void card.offsetWidth; 
    card.classList.add('nova-chamada');

    setTimeout(() => {
        executarAcessibilidade(nomeAuditivo, paciente.local);
    }, 400);
}

function executarAcessibilidade(nome, local) {
    const mensagem = `Paciente ${nome}, favor dirigir-se à ${local}`;

    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }

    if (window.VLibras && window.VLibras.WidgetInstance) {
        window.VLibras.WidgetInstance.dictionary.translate(mensagem);
    }

    const tempoDeEspera = primeiraChamadaVlibras ? 3500 : 1800;
    primeiraChamadaVlibras = false;

    setTimeout(() => {
        if ('speechSynthesis' in window) {
            const frase = new SpeechSynthesisUtterance(mensagem);
            frase.lang = 'pt-BR';
            frase.rate = 0.85;
            window.speechSynthesis.speak(frase);
        }
    }, tempoDeEspera);
}
function simularChamada() {
    const pacientes = [
        {
            "nomeCompleto": "Rafael da Conceição Silva Guimarães",
            "nomeSocial": "Daniela Silva Guimarães",
            "local": "Sala de Atendimento 1",
            "medico": "Dr. Carlos Oliveira",
            "deficienteAuditivo": true
        },
        {
            "nomeCompleto": "Élen de Araujo Guimarães",
            "local": "Consultório 2",
            "medico": "Dra. Ana Pereira",
            "deficienteAuditivo": false
        },
        {
            "nomeCompleto": "Pedro Santos",
            "nomeSocial": "Sara Silva dos Santos",
            "local": "Sala de Espera 3",
            "medico": "Dr. Lucas Almeida",
            "deficienteAuditivo": true
        },
        {
            "nomeCompleto": "Maria Fernanda Oliveira",
            "nomeSocial": "Pedro Fernando Oliveira",
            "local": "Consultório 2",
            "medico": "Dra. Ana Pereira",
            "deficienteAuditivo": false
        },
    ];
    
    let pacienteAleatorio;
    do {
        pacienteAleatorio = pacientes[Math.floor(Math.random() * pacientes.length)];
    } while (pacienteAtualGlobal && pacienteAleatorio.nomeCompleto === pacienteAtualGlobal.nomeCompleto);
    
    chamarPaciente(pacienteAleatorio);
}

setTimeout(simularChamada, 2000);
setInterval(simularChamada, 10000);