import React, { useState, useEffect } from 'react';
import { X, Search, CheckCircle } from 'lucide-react';
import '../index.css';
import { sociosService, profissionaisService } from '../lib/supabase';
import initialSocios from '../socios.json';

const PROFISSIONAIS_DEFAULT = [
  { id: 1, nome: 'Dr. João Silva', especialidade: 'Clínico Geral' },
  { id: 2, nome: 'Dra. Maria Souza', especialidade: 'Pediatria' },
  { id: 3, nome: 'Dra. Ana Clara', especialidade: 'Psicologia' },
  { id: 4, nome: 'Dr. Roberto Carlos', especialidade: 'Fisioterapia' },
  { id: 5, nome: 'Dra. Silvia Santos', especialidade: 'Fisioterapia' },
  { id: 6, nome: 'Dr. Carlos Almeida', especialidade: 'Ortopedia' },
];

const MODALIDADES_DEFAULT = [
  'Clínico Geral', 'Pediatria', 'Psicologia', 'Fisioterapia', 'Ortopedia', 'Cardiologia', 'Dermatologia', 'Natação', 'Hidroginástica'
];

const ConsultaForm = ({ initialData = null, consulta = null, onClose, onCancel, onSave }) => {
  const init = initialData || consulta || {};
  const handleClose = () => {
    if (onClose) onClose();
    else if (onCancel) onCancel();
  };

  const [sociosList, setSociosList] = useState(initialSocios);
  const [profissionaisList, setProfissionaisList] = useState(PROFISSIONAIS_DEFAULT);
  
  const [pacientePesquisa, setPacientePesquisa] = useState('');
  const [pacienteSelecionado, setPacienteSelecionado] = useState(init.paciente || null);
  const [profissional, setProfissional] = useState(init.profissional || 'Dr. João Silva');
  const [modalidade, setModalidade] = useState(init.modalidade || 'Clínico Geral');
  const [convenio, setConvenio] = useState(init.convenio || 'Particular');
  const [carteirinha, setCarteirinha] = useState(init.carteirinha || '');
  const [data, setData] = useState(init.data || new Date().toISOString().split('T')[0]);
  const [hora, setHora] = useState(init.hora || '14:00');
  const [valor, setValor] = useState(init.valor ?? 150);
  const [status, setStatus] = useState(init.status || 'Agendado');
  const [observacoes, setObservacoes] = useState(init.observacoes || '');

  useEffect(() => {
    sociosService.getAll().then(data => {
      if (data && data.length > 0) setSociosList(data);
    });
    profissionaisService.getAll().then(data => {
      if (data && data.length > 0) setProfissionaisList(data);
    });
  }, []);

  const pacientesFiltrados = sociosList.filter(s => 
    (s.nNome || '').toLowerCase().includes(pacientePesquisa.toLowerCase())
  ).slice(0, 6);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    const nomePaciente = pacienteSelecionado || pacientePesquisa.trim();
    if (!nomePaciente || !profissional || !modalidade || !data || !hora) {
      alert('Por favor, preencha os campos obrigatórios (Paciente, Profissional, Modalidade, Data e Hora).');
      return;
    }

    const consultaSalva = {
      id: init.id || Date.now(),
      paciente: nomePaciente,
      profissional,
      modalidade,
      convenio: convenio || 'Particular',
      carteirinha,
      data,
      hora,
      valor: convenio === 'Particular' ? parseFloat(valor || 0) : 0,
      status,
      observacoes
    };

    if (onSave) {
      onSave(consultaSalva);
    }
    handleClose();
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(5px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 3500,
      padding: '20px'
    }}>
      <div className="glass-card" style={{
        width: '100%',
        maxWidth: '620px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        padding: '0',
        overflow: 'hidden',
        background: 'var(--bg-primary)',
        borderRadius: '16px',
        boxShadow: '0 25px 50px rgba(0,0,0,0.5)'
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', margin: 0 }}>
              {init.id ? 'Editar Agendamento' : 'Novo Agendamento de Consulta'}
            </h2>
            <p className="subtitle" style={{ margin: '4px 0 0 0', fontSize: '0.85rem' }}>
              {init.id ? 'Atualize os dados da consulta' : 'Marque uma nova consulta na agenda'}
            </p>
          </div>
          <button 
            type="button"
            onClick={handleClose} 
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '50%'
            }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Formulário */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '18px', overflowY: 'auto' }}>
          
          {/* Selecionar Paciente */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
              * Paciente / Sócio:
            </label>
            {!pacienteSelecionado ? (
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
                <input 
                  type="text" 
                  placeholder="Digite o nome do paciente..."
                  value={pacientePesquisa}
                  onChange={e => setPacientePesquisa(e.target.value)}
                  style={{ 
                    background: 'rgba(0,0,0,0.25)', 
                    border: '1px solid var(--border-color)', 
                    padding: '10px 12px 10px 36px', 
                    borderRadius: '8px',
                    color: 'white',
                    outline: 'none',
                    fontSize: '0.95rem',
                    width: '100%',
                    boxSizing: 'border-box'
                  }} 
                />
                {pacientePesquisa && pacientesFiltrados.length > 0 && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px', marginTop: '4px', zIndex: 10, boxShadow: '0 8px 20px rgba(0,0,0,0.4)', maxHeight: '180px', overflowY: 'auto' }}>
                    {pacientesFiltrados.map(p => (
                      <div 
                        key={p['Código']} 
                        style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-color)', cursor: 'pointer', color: 'white', fontSize: '0.9rem' }}
                        onClick={() => {
                          setPacienteSelecionado(p.nNome);
                          setPacientePesquisa('');
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.15)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <strong>{p.nNome}</strong> {p.CPF ? `• CPF: ${p.CPF}` : ''}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(34, 197, 94, 0.12)', border: '1px solid rgba(34, 197, 94, 0.3)', padding: '10px 14px', borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle size={16} color="#4ade80" />
                  <span style={{ color: '#4ade80', fontWeight: 600 }}>{pacienteSelecionado}</span>
                </div>
                <button 
                  type="button"
                  onClick={() => setPacienteSelecionado(null)} 
                  style={{ background: 'transparent', border: 'none', color: '#f87171', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 600 }}
                >
                  Alterar
                </button>
              </div>
            )}
          </div>

          {/* Médico e Especialidade */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>* Médico / Profissional</label>
              <select 
                value={profissional}
                onChange={e => setProfissional(e.target.value)}
                style={{ 
                  background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-color)', 
                  padding: '10px 12px', borderRadius: '8px', color: 'white',
                  outline: 'none', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box'
                }} 
              >
                {profissionaisList.map(m => (
                  <option key={m.id || m.nome} value={m.nome} style={{ background: '#1a1d24' }}>
                    {m.nome} ({m.especialidade || 'Médico'})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>* Modalidade</label>
              <select 
                value={modalidade}
                onChange={e => setModalidade(e.target.value)}
                style={{ 
                  background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-color)', 
                  padding: '10px 12px', borderRadius: '8px', color: 'white',
                  outline: 'none', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box'
                }} 
              >
                {MODALIDADES_DEFAULT.map(m => (
                  <option key={m} value={m} style={{ background: '#1a1d24' }}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Convênio e Carteirinha */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>* Convênio</label>
              <select 
                value={convenio}
                onChange={e => setConvenio(e.target.value)}
                style={{ 
                  background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-color)', 
                  padding: '10px 12px', borderRadius: '8px', color: 'white',
                  outline: 'none', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box'
                }} 
              >
                <option value="Particular" style={{ background: '#1a1d24' }}>Particular</option>
                <option value="SUS" style={{ background: '#1a1d24' }}>SUS</option>
                <option value="Unimed" style={{ background: '#1a1d24' }}>Unimed</option>
                <option value="Bradesco Saúde" style={{ background: '#1a1d24' }}>Bradesco Saúde</option>
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Nº da Carteirinha</label>
              <input 
                type="text"
                value={carteirinha}
                onChange={e => setCarteirinha(e.target.value)}
                placeholder="Ex: 00123456789"
                style={{ 
                  background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-color)', 
                  padding: '10px 12px', borderRadius: '8px', color: 'white',
                  outline: 'none', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box'
                }} 
              />
            </div>
          </div>

          {/* Data, Horário e Valor */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>* Data</label>
              <input 
                type="date"
                required
                value={data}
                onChange={e => setData(e.target.value)}
                style={{ 
                  background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-color)', 
                  padding: '10px 12px', borderRadius: '8px', color: 'white',
                  outline: 'none', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box', colorScheme: 'dark'
                }} 
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>* Horário</label>
              <input 
                type="time"
                required
                value={hora}
                onChange={e => setHora(e.target.value)}
                style={{ 
                  background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-color)', 
                  padding: '10px 12px', borderRadius: '8px', color: 'white',
                  outline: 'none', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box', colorScheme: 'dark'
                }} 
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: '#4ade80', fontSize: '0.85rem', fontWeight: 600 }}>Valor (R$)</label>
              <input 
                type="number"
                step="0.01"
                disabled={convenio !== 'Particular'}
                value={convenio === 'Particular' ? valor : 0}
                onChange={e => setValor(e.target.value)}
                placeholder="150,00"
                style={{ 
                  background: 'rgba(0,0,0,0.25)', 
                  border: '1px solid rgba(34, 197, 94, 0.4)', 
                  padding: '10px 12px', borderRadius: '8px', color: '#4ade80',
                  outline: 'none', fontSize: '0.95rem', fontWeight: 700, width: '100%', boxSizing: 'border-box'
                }} 
              />
            </div>
          </div>

          {/* Observações */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>Observações</label>
            <textarea 
              rows={2}
              value={observacoes}
              onChange={e => setObservacoes(e.target.value)}
              placeholder="Ex: Primeira consulta, paciente com queixas de rotina..."
              style={{ 
                background: 'rgba(0,0,0,0.25)', border: '1px solid var(--border-color)', 
                padding: '10px 12px', borderRadius: '8px', color: 'white',
                outline: 'none', fontSize: '0.9rem', width: '100%', boxSizing: 'border-box', resize: 'vertical'
              }} 
            />
          </div>

        </div>

        {/* Footer com Cancelar e Salvar */}
        <div style={{
          padding: '16px 24px',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '12px',
          background: 'rgba(0,0,0,0.15)'
        }}>
          <button 
            type="button"
            onClick={handleClose} 
            style={{
              background: 'var(--bg-secondary)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border-color)',
              padding: '10px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 500
            }}
          >
            Cancelar
          </button>
          
          <button 
            type="button"
            onClick={handleSubmit}
            style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: 'white',
              border: 'none',
              padding: '10px 28px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.4)'
            }}
          >
            {init.id ? 'Salvar Alterações' : 'Confirmar Agendamento'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConsultaForm;
