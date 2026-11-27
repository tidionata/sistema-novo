import React, { useState, useEffect } from 'react';
import { Search, Plus, UserCircle, Edit2, Trash2, KeyRound, Mail, Lock } from 'lucide-react';
import { profissionaisService, getLocalProfissionais } from '../lib/supabase';

const Profissionais = () => {
  const [profissionais, setProfissionais] = useState(() => getLocalProfissionais());
  const [pesquisa, setPesquisa] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [profissionalEmEdicao, setProfissionalEmEdicao] = useState(null);

  const [form, setForm] = useState({ 
    nome: '', 
    especialidade: '', 
    telefone: '', 
    status: 'Ativo',
    email: '',
    senha: ''
  });

  useEffect(() => {
    profissionaisService.getAll().then(data => {
      if (data && Array.isArray(data)) {
        setProfissionais(data);
      }
    });
  }, []);

  const handleOpenForm = (profissional = null) => {
    if (profissional) {
      setProfissionalEmEdicao(profissional);
      setForm({ 
        ...profissional,
        email: profissional.email || '',
        senha: ''
      });
    } else {
      setProfissionalEmEdicao(null);
      setForm({ 
        nome: '', 
        especialidade: '', 
        telefone: '', 
        status: 'Ativo',
        email: '',
        senha: ''
      });
    }
    setIsFormOpen(true);
  };

  const handleSave = async () => {
    if (!form.nome || !form.especialidade) {
      alert("Nome e especialidade são obrigatórios.");
      return;
    }

    const salvo = await profissionaisService.save(form);

    if (profissionalEmEdicao) {
      setProfissionais(profissionais.map(p => p.id === form.id ? salvo : p));
    } else {
      setProfissionais([...profissionais, salvo]);
    }
    setIsFormOpen(false);
  };

  const handleExcluir = async (id) => {
    if (window.confirm("Deseja realmente excluir este profissional?")) {
      // Atualiza o estado da tela imediatamente
      setProfissionais(prev => prev.filter(p => String(p.id) !== String(id)));
      await profissionaisService.delete(id);
    }
  };

  const profissionaisFiltrados = profissionais.filter(p => 
    p.nome.toLowerCase().includes(pesquisa.toLowerCase()) || 
    p.especialidade.toLowerCase().includes(pesquisa.toLowerCase())
  );

  return (
    <div className="page-content">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h2>Profissionais</h2>
          <p className="subtitle">Gerencie os profissionais de saúde e parceiros</p>
        </div>
        
        <div style={{ display: 'flex', gap: '16px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-secondary)' }} />
            <input 
              type="text" 
              placeholder="Pesquisar nome ou especialidade..." 
              value={pesquisa}
              onChange={(e) => setPesquisa(e.target.value)}
              style={{ 
                background: 'var(--bg-secondary)', 
                border: '1px solid var(--border-color)', 
                padding: '10px 16px 10px 36px', 
                borderRadius: '8px',
                color: 'white',
                outline: 'none',
                width: '300px'
              }} 
            />
          </div>
          
          <button 
            className="action-button primary"
            onClick={() => handleOpenForm()}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '8px', background: 'var(--accent-primary)', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 600 }}
          >
            <Plus size={18} />
            Novo Profissional
          </button>
        </div>
      </div>
      
      <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--border-color)' }}>
              <tr>
                <th style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Profissional</th>
                <th style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Especialidade / Modalidade</th>
                <th style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Telefone</th>
                <th style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: 600, color: 'var(--text-secondary)' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {profissionaisFiltrados.map((prof) => (
                <tr key={prof.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background 0.2s' }} onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <UserCircle size={24} color="var(--accent-primary)" />
                      </div>
                      <span style={{ fontWeight: 500 }}>{prof.nome}</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>{prof.especialidade}</td>
                  <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>{prof.telefone || '-'}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ 
                      padding: '4px 12px', 
                      borderRadius: '20px', 
                      fontSize: '0.85rem',
                      background: prof.status === 'Ativo' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: prof.status === 'Ativo' ? '#4ade80' : '#f87171'
                    }}>
                      {prof.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => handleOpenForm(prof)}
                        style={{ background: 'rgba(255,255,255,0.05)', border: 'none', color: 'white', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleExcluir(prof.id)}
                        style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', color: '#f87171', padding: '6px', borderRadius: '6px', cursor: 'pointer' }}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {profissionaisFiltrados.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    Nenhum profissional encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isFormOpen && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(5px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px'
        }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', background: 'var(--bg-primary)' }}>
            <h3 style={{ marginBottom: '20px' }}>{profissionalEmEdicao ? 'Editar Profissional' : 'Novo Profissional'}</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Nome Completo *</label>
                <input 
                  type="text" 
                  placeholder="Ex: Dr. Carlos Ferreira"
                  value={form.nome} 
                  onChange={e => setForm({...form, nome: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Especialidade / Modalidade *</label>
                <input 
                  type="text" 
                  placeholder="Ex: Clínico Geral, Fisioterapia, etc." 
                  value={form.especialidade} 
                  onChange={e => setForm({...form, especialidade: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Telefone</label>
                  <input 
                    type="text" 
                    placeholder="(11) 99999-9999"
                    value={form.telefone} 
                    onChange={e => setForm({...form, telefone: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Status</label>
                  <select 
                    value={form.status} onChange={e => setForm({...form, status: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '6px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', color: 'white', boxSizing: 'border-box' }}
                  >
                    <option value="Ativo" style={{background: 'var(--bg-secondary)'}}>Ativo</option>
                    <option value="Inativo" style={{background: 'var(--bg-secondary)'}}>Inativo</option>
                  </select>
                </div>
              </div>

              {/* DADOS DE ENTRADA / LOGIN DO MÉDICO */}
              <div style={{ 
                background: 'rgba(99, 102, 241, 0.08)', 
                border: '1px solid rgba(99, 102, 241, 0.25)', 
                borderRadius: '8px', 
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <KeyRound size={16} color="#818cf8" />
                  <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#818cf8' }}>
                    Dados de Acesso (Login no Portal do Médico)
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                  Defina o e-mail e a senha para o médico acessar diretamente o prontuário e seus atendimentos.
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>E-mail de Login</label>
                    <input 
                      type="email" 
                      placeholder="medico@boasnovas.com" 
                      value={form.email} 
                      onChange={e => setForm({...form, email: e.target.value})}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', color: 'white', boxSizing: 'border-box', fontSize: '0.85rem' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '4px', color: 'var(--text-secondary)', fontSize: '0.8rem' }}>Senha de Entrada</label>
                    <input 
                      type="password" 
                      placeholder="Senha do médico" 
                      value={form.senha} 
                      onChange={e => setForm({...form, senha: e.target.value})}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', color: 'white', boxSizing: 'border-box', fontSize: '0.85rem' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => setIsFormOpen(false)} style={{ background: 'transparent', color: 'var(--text-secondary)', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer' }}>Cancelar</button>
              <button onClick={handleSave} style={{ background: 'var(--accent-primary)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profissionais;
