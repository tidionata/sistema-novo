import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://mfxhblwklziyccvcqelq.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_KSQGSfvs5ywJ4hyl4255vA_kvpLC_0z';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ==========================================
// MAPPERS (Banco <-> Interface)
// ==========================================

export const mapSocioFromDb = (db) => {
  if (!db) return null;
  return {
    id: db.id,
    'Código': db.codigo || db.id,
    nNome: db.nome || '',
    CPF: db.cpf || '',
    RG: db.rg || '',
    Telefones: db.telefones || db.celular || '',
    Celular: db.celular || db.telefones || '',
    NDia: db.n_dia,
    NMes: db.n_mes,
    NAno: db.n_ano,
    Natural: db.naturalidade || '',
    'Estado Civil': db.estado_civil || 'SOLTEIRO(A)',
    DataCadastro: db.data_cadastro,
    'Tipo Sanguinio': db.tipo_sanguineo || '',
    Categoria: db.categoria || 'ASSOCIADO (A) USUÁRIO',
    Sexo: db.sexo || 'M',
    'Situação': db.situacao || 'ATIVO',
    'Agente Cadastrador': db.agente_cadastrador || '',
    DataCancelamento: db.data_cancelamento,
    Estado: db.estado || 'RO',
    'Endereço de Email': db.email || '',
    fotoUrl: db.foto_url || null,
    OBS: db.obs || '',
    tipoEndereco: db.tipo_endereco || 'RESIDENCIAL',
    logradouro: db.logradouro || '',
    numero: db.numero || '',
    complemento: db.complemento || '',
    bairro: db.bairro || '',
    cidade: db.cidade || '',
    cep: db.cep || '',
    telefoneFixo: db.telefone_fixo || '',
    dependentes: Array.isArray(db.dependentes) ? db.dependentes : [],
    documentos: Array.isArray(db.documentos) ? db.documentos : []
  };
};

export const mapSocioToDb = (socio) => {
  const codigo = Number(socio['Código'] || socio.codigo || Date.now());
  return {
    codigo,
    nome: (socio.nNome || socio.nome || '').trim().toUpperCase(),
    cpf: socio.CPF || socio.cpf || null,
    rg: socio.RG || socio.rg || null,
    telefones: socio.Telefones || socio.Celular || socio.telefones || null,
    celular: socio.Celular || socio.Telefones || socio.celular || null,
    n_dia: socio.NDia ? Number(socio.NDia) : null,
    n_mes: socio.NMes ? Number(socio.NMes) : null,
    n_ano: socio.NAno ? Number(socio.NAno) : null,
    naturalidade: socio.Natural || socio.naturalidade || null,
    estado_civil: socio['Estado Civil'] || socio.estado_civil || 'SOLTEIRO(A)',
    data_cadastro: socio.DataCadastro || socio.data_cadastro || new Date().toISOString(),
    tipo_sanguineo: socio['Tipo Sanguinio'] || socio.tipo_sanguineo || null,
    categoria: socio.Categoria || socio.categoria || 'ASSOCIADO (A) USUÁRIO',
    sexo: socio.Sexo || socio.sexo || 'M',
    situacao: socio['Situação'] || socio.situacao || 'ATIVO',
    agente_cadastrador: socio['Agente Cadastrador'] || socio.agente_cadastrador || null,
    data_cancelamento: socio.DataCancelamento || socio.data_cancelamento || null,
    estado: socio.Estado || socio.estado || 'RO',
    email: socio['Endereço de Email'] || socio.email || null,
    foto_url: socio.fotoUrl || socio.foto_url || null,
    obs: socio.OBS || socio.obs || null,
    tipo_endereco: socio.tipoEndereco || socio.tipo_endereco || 'RESIDENCIAL',
    logradouro: socio.logradouro || null,
    numero: socio.numero || null,
    complemento: socio.complemento || null,
    bairro: socio.bairro || null,
    cidade: socio.cidade || null,
    cep: socio.cep || null,
    telefone_fixo: socio.telefoneFixo || socio.telefone_fixo || null,
    dependentes: Array.isArray(socio.dependentes) ? socio.dependentes : [],
    documentos: Array.isArray(socio.documentos) ? socio.documentos : []
  };
};

export const mapFaturaFromDb = (db) => {
  if (!db) return null;
  return {
    NumOrdem: db.num_ordem,
    NumFatura: db.num_fatura,
    Duplicata: db.duplicata,
    ValorDuplicata: Number(db.valor_duplicata) || 0,
    dtVencimento: db.dt_vencimento,
    dtPago: db.dt_pago,
    Descontos: Number(db.descontos) || 0,
    status: db.status || (db.dt_pago ? 'Pago' : 'Pendente')
  };
};

export const mapFaturaToDb = (fatura) => {
  return {
    num_ordem: Number(fatura.NumOrdem),
    num_fatura: Number(fatura.NumFatura),
    duplicata: fatura.Duplicata ? Number(fatura.Duplicata) : null,
    valor_duplicata: Number(fatura.ValorDuplicata) || 0,
    dt_vencimento: fatura.dtVencimento ? String(fatura.dtVencimento) : null,
    dt_pago: fatura.dtPago ? String(fatura.dtPago) : null,
    descontos: Number(fatura.Descontos) || 0,
    status: fatura.status || (fatura.dtPago ? 'Pago' : 'Pendente'),
    socio_codigo: Number(fatura.NumFatura)
  };
};

// ==========================================
// SERVIÇOS DE BANCO DE DADOS
// ==========================================

export const getLocalSocios = () => {
  try {
    const raw = localStorage.getItem('abn_socios');
    if (raw !== null) {
      return JSON.parse(raw);
    }
  } catch {}
  return [];
};

export const setLocalSocios = (socios) => {
  try {
    localStorage.setItem('abn_socios', JSON.stringify(socios));
  } catch {}
};

export const sociosService = {
  async getAll() {
    // Se o cache local já foi inicializado (chave existe), usar ele como fonte da verdade
    // Isso garante que exclusões feitas pelo usuário não sejam desfeitas pelo Supabase
    const cacheRaw = localStorage.getItem('abn_socios');
    if (cacheRaw !== null) {
      try { return JSON.parse(cacheRaw); } catch {}
    }
    // Primeira vez (sem cache): busca do Supabase para popular o cache
    try {
      const { data, error } = await supabase
        .from('socios')
        .select('*')
        .order('codigo', { ascending: true });

      if (error) {
        console.warn('[Supabase] Tabela socios ainda não existe ou sem permissão.', error.message);
        return [];
      }
      if (data) {
        const mapeados = data.map(mapSocioFromDb);
        setLocalSocios(mapeados);
        return mapeados;
      }
      return [];
    } catch (err) {
      console.warn('[Supabase] Erro ao buscar socios. Fallback local:', err);
      return [];
    }
  },

  async save(socio) {
    const codigoSocio = Number(socio['Código'] || socio.codigo || Date.now());
    const dbPayload = mapSocioToDb(socio);
    const socioNormalizado = { ...socio, 'Código': codigoSocio };

    // Atualiza cache local primeiro
    const local = getLocalSocios();
    const idx = local.findIndex(s => String(s['Código'] || s.codigo || s.id) === String(codigoSocio));
    let updatedLocal;
    if (idx >= 0) {
      updatedLocal = [...local];
      updatedLocal[idx] = socioNormalizado;
    } else {
      updatedLocal = [socioNormalizado, ...local];
    }
    setLocalSocios(updatedLocal);

    try {
      const { data, error } = await supabase
        .from('socios')
        .upsert(dbPayload, { onConflict: 'codigo' })
        .select();

      if (error) throw error;
      const salvo = (data && data[0]) ? mapSocioFromDb(data[0]) : socioNormalizado;
      const finalLocal = updatedLocal.map(s => String(s['Código'] || s.codigo || s.id) === String(codigoSocio) ? salvo : s);
      setLocalSocios(finalLocal);
      return salvo;
    } catch (err) {
      console.error('[Supabase] Erro ao salvar socio no banco (salvo no cache local):', err);
      return socioNormalizado;
    }
  },

  async delete(codigo) {
    const numCodigo = Number(codigo);
    // Atualiza cache local imediatamente
    const local = getLocalSocios();
    const filtered = local.filter(s => String(s['Código'] || s.codigo || s.id) !== String(codigo));
    setLocalSocios(filtered);

    try {
      let query = supabase.from('socios').delete();
      if (!isNaN(numCodigo) && numCodigo > 0) {
        query = query.or(`codigo.eq.${numCodigo},id.eq.${numCodigo}`);
      } else {
        query = query.eq('codigo', codigo);
      }
      const { error } = await query;
      if (error) {
        console.error('[Supabase] Erro ao excluir socio no banco:', error);
      }
      // Também remove faturas associadas se existirem
      try {
        if (!isNaN(numCodigo) && numCodigo > 0) {
          await supabase.from('faturas').delete().or(`socio_codigo.eq.${numCodigo},num_fatura.eq.${numCodigo}`);
        }
      } catch {}
      return true;
    } catch (err) {
      console.error('[Supabase] Erro ao excluir socio:', err);
      return true;
    }
  },

  async deleteAll() {
    setLocalSocios([]);
    try {
      // Deleta todos os sócios do banco Supabase
      const { error } = await supabase.from('socios').delete().gte('id', 0);
      if (error) {
        await supabase.from('socios').delete().neq('codigo', -999999);
      }
      // Também limpa faturas de teste
      try {
        await supabase.from('faturas').delete().gte('num_ordem', 0);
      } catch {}
      return true;
    } catch (err) {
      console.error('[Supabase] Erro ao excluir todos os sócios:', err);
      return true;
    }
  }
};

export const financeiroService = {
  async getAll() {
    try {
      const { data, error } = await supabase
        .from('faturas')
        .select('*')
        .order('num_ordem', { ascending: false });

      if (error) {
        console.warn('[Supabase] Tabela faturas ainda não existe.', error.message);
        if (localStorage.getItem('abn_sistema_limpo') === 'true') return [];
        return [];
      }
      if (data) {
        return data.map(mapFaturaFromDb);
      }
      return [];
    } catch (err) {
      console.warn('[Supabase] Erro ao buscar faturas:', err);
      return [];
    }
  },

  async save(fatura) {
    const dbPayload = mapFaturaToDb(fatura);
    try {
      const { data, error } = await supabase
        .from('faturas')
        .upsert(dbPayload, { onConflict: 'num_ordem' })
        .select();

      if (error) throw error;
      return (data && data[0]) ? mapFaturaFromDb(data[0]) : fatura;
    } catch (err) {
      console.error('[Supabase] Erro ao salvar fatura:', err);
      return fatura;
    }
  },

  async updatePagamento(numOrdem, dtPago = new Date().toISOString(), status = 'Pago') {
    try {
      const { data, error } = await supabase
        .from('faturas')
        .update({ dt_pago: dtPago, status: status })
        .eq('num_ordem', numOrdem)
        .select();

      if (error) throw error;
      return (data && data[0]) ? mapFaturaFromDb(data[0]) : null;
    } catch (err) {
      console.error('[Supabase] Erro ao atualizar pagamento:', err);
      return null;
    }
  }
};

// --- localStorage helpers para profissionais ---
export const INITIAL_PROFISSIONAIS = [];

export const getLocalProfissionais = () => {
  let list = [];
  try {
    const raw = localStorage.getItem('abn_profissionais');
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = [...parsed];
    }
  } catch {}

  // Sincroniza médicos de abn_usuarios
  try {
    const rawUsers = localStorage.getItem('abn_usuarios');
    if (rawUsers) {
      const users = JSON.parse(rawUsers);
      users.filter(u => u.cargo === 'medico' && u.nome).forEach(u => {
        const jaExiste = list.some(p => p.nome.trim().toLowerCase() === u.nome.trim().toLowerCase());
        if (!jaExiste) {
          list.push({
            id: u.id || Date.now(),
            nome: u.nome,
            especialidade: u.especialidade || 'Clínico Geral',
            telefone: u.telefone || '',
            status: 'Ativo'
          });
        }
      });
    }
  } catch {}

  // Sincroniza médico logado atualmente (abn_current_user)
  try {
    const rawCurrent = localStorage.getItem('abn_current_user');
    if (rawCurrent) {
      const cur = JSON.parse(rawCurrent);
      if (cur && cur.cargo === 'medico' && cur.nome) {
        const jaExiste = list.some(p => p.nome.trim().toLowerCase() === cur.nome.trim().toLowerCase());
        if (!jaExiste) {
          list.push({
            id: cur.id || Date.now(),
            nome: cur.nome,
            especialidade: cur.especialidade || 'Clínico Geral',
            telefone: cur.telefone || '',
            status: 'Ativo'
          });
        }
      }
    }
  } catch {}

  setLocalProfissionais(list);
  return list;
};

export const setLocalProfissionais = (lista) => {
  try {
    localStorage.setItem('abn_profissionais', JSON.stringify(lista));
  } catch {}
};

export const profissionaisService = {
  async getAll() {
    try {
      const { data, error } = await supabase
        .from('profissionais')
        .select('*')
        .order('nome', { ascending: true });

      if (!error && Array.isArray(data) && data.length > 0) {
        setLocalProfissionais(data);
        return data;
      }
    } catch (err) {
      console.warn('Erro ao consultar profissionais no Supabase:', err);
    }

    // Fallback no cache local
    return getLocalProfissionais();
  },

  async save(prof) {
    const local = getLocalProfissionais();
    const id = prof.id || Date.now();
    const profNormalizado = { ...prof, id };

    const idx = local.findIndex(p => String(p.id) === String(id));
    let updatedLocal;
    if (idx >= 0) {
      updatedLocal = [...local];
      updatedLocal[idx] = profNormalizado;
    } else {
      updatedLocal = [...local, profNormalizado];
    }
    setLocalProfissionais(updatedLocal);

    // Se foram informados e-mail e senha, cria/atualiza a conta de acesso para login do médico
    if (prof.email) {
      try {
        await usuariosService.create({
          nome: prof.nome,
          email: prof.email,
          senha: prof.senha || '123456',
          cargo: 'medico',
          especialidade: prof.especialidade || 'Clínico Geral',
          telefone: prof.telefone || null,
          ativo: prof.status !== 'Inativo'
        });
      } catch (uErr) {
        console.warn('Erro ao criar conta de usuário vinculada ao profissional:', uErr);
      }
    }

    try {
      const payload = {
        nome: prof.nome,
        especialidade: prof.especialidade,
        telefone: prof.telefone || null,
        status: prof.status || 'Ativo'
      };
      if (prof.id && typeof prof.id === 'number' && prof.id < 1000000000) {
        payload.id = prof.id;
      }
      const { data, error } = await supabase
        .from('profissionais')
        .upsert(payload)
        .select();

      if (error) throw error;
      const salvo = (data && data[0]) ? { ...data[0], email: prof.email } : profNormalizado;
      const finalLocal = updatedLocal.map(p => (String(p.id) === String(id) || String(p.id) === String(salvo.id)) ? salvo : p);
      setLocalProfissionais(finalLocal);
      return salvo;
    } catch (err) {
      console.warn('[Supabase] Aviso ao salvar profissional (salvo no cache local):', err);
      return profNormalizado;
    }
  },

  async delete(id) {
    // 1. Remove do cache local imediatamente (fonte da verdade)
    const local = getLocalProfissionais();
    const filtered = local.filter(p => String(p.id) !== String(id));
    setLocalProfissionais(filtered);

    // 2. Tenta remover do Supabase caso exista no banco
    try {
      const { error } = await supabase.from('profissionais').delete().eq('id', id);
      if (error) {
        console.warn('[Supabase] Erro ao excluir do banco (já removido localmente):', error.message);
      }
      return true;
    } catch (err) {
      console.warn('[Supabase] Erro ao excluir profissional do banco:', err);
      return true;
    }
  }
};

// --- localStorage helpers para consultas ---
const getLocalConsultas = () => {
  try {
    const raw = localStorage.getItem('abn_consultas');
    if (raw) return JSON.parse(raw);
  } catch {}
  return [];
};
const setLocalConsultas = (lista) => {
  try { localStorage.setItem('abn_consultas', JSON.stringify(lista)); } catch {}
};

export { getLocalConsultas };

export const consultasService = {
  async getAll() {
    // Se o cache local já foi inicializado (chave existe), usar ele como fonte da verdade
    // Isso garante que exclusões feitas pelo usuário não sejam desfeitas pelo Supabase
    const cacheRaw = localStorage.getItem('abn_consultas');
    if (cacheRaw !== null) {
      // Cache existe: retorna ele imediatamente, depois sincroniza em background se quiser
      try { return JSON.parse(cacheRaw); } catch {}
    }
    // Primeira vez (sem cache): busca do Supabase para popular o cache
    try {
      const { data, error } = await supabase
        .from('consultas')
        .select('*')
        .order('data', { ascending: false });

      if (error) throw error;
      const lista = Array.isArray(data) ? data : [];
      setLocalConsultas(lista);
      return lista;
    } catch {
      return [];
    }
  },

  async save(consulta) {
    try {
      const payload = {
        data: consulta.data,
        hora: consulta.hora,
        paciente: consulta.paciente,
        profissional: consulta.profissional,
        modalidade: consulta.modalidade,
        convenio: consulta.convenio || 'Particular',
        carteirinha: consulta.carteirinha || null,
        valor: Number(consulta.valor) || 0,
        status: consulta.status || 'Agendado',
        observacoes: consulta.observacoes || null
      };
      if (consulta.id && typeof consulta.id === 'number' && consulta.id < 1000000000) {
        payload.id = consulta.id;
      }
      const { data, error } = await supabase
        .from('consultas')
        .upsert(payload)
        .select();

      if (error) throw error;
      const salvo = (data && data[0]) ? data[0] : consulta;

      // Atualiza cache local
      const cache = getLocalConsultas();
      const idx = cache.findIndex(c => String(c.id) === String(salvo.id));
      if (idx >= 0) cache[idx] = salvo; else cache.unshift(salvo);
      setLocalConsultas(cache);

      // INTEGRAÇÃO FINANCEIRA AUTOMÁTICA:
      // Se a consulta possui valor particular (ex: R$ 150), lança a fatura no Financeiro
      if (Number(salvo.valor) > 0) {
        try {
          const numOrdemFatura = Number(salvo.id) * 1000 + 1;
          const faturaPayload = {
            num_ordem: numOrdemFatura,
            num_fatura: Number(salvo.id),
            duplicata: 1,
            valor_duplicata: Number(salvo.valor),
            dt_vencimento: salvo.data,
            dt_pago: (salvo.status === 'Concluído' || salvo.status === 'Atendido') ? salvo.data : null,
            status: (salvo.status === 'Concluído' || salvo.status === 'Atendido') ? 'Pago' : 'Pendente',
            socio_codigo: Number(salvo.id)
          };
          await supabase.from('faturas').upsert(faturaPayload, { onConflict: 'num_ordem' });
        } catch (fErr) {
          console.warn('[Financeiro] Falha ao sincronizar fatura da consulta:', fErr);
        }
      }

      return salvo;
    } catch (err) {
      console.error('[Supabase] Erro ao salvar consulta:', err);
      // Fallback: salva só no cache local
      const cache = getLocalConsultas();
      const tmpId = consulta.id || Date.now();
      const salvo = { ...consulta, id: tmpId };
      const idx = cache.findIndex(c => String(c.id) === String(tmpId));
      if (idx >= 0) cache[idx] = salvo; else cache.unshift(salvo);
      setLocalConsultas(cache);
      return salvo;
    }
  },

  async delete(id) {
    // Remove do cache local imediatamente
    const cache = getLocalConsultas().filter(c => String(c.id) !== String(id));
    setLocalConsultas(cache);
    try {
      const { error } = await supabase.from('consultas').delete().eq('id', id);
      if (error) throw error;
      // Remove fatura vinculada se existir
      try {
        await supabase.from('faturas').delete().eq('num_ordem', Number(id) * 1000 + 1);
      } catch {}
      return true;
    } catch (err) {
      console.error('[Supabase] Erro ao excluir consulta:', err);
      return false; // já foi removido do cache local
    }
  },

  async deleteAll() {
    setLocalConsultas([]);
    try {
      await supabase.from('consultas').delete().neq('id', 0);
    } catch {}
  }
};

// ==========================================
// CURSOS E ATIVIDADES
// ==========================================

export const INITIAL_CURSOS = [
  { 
    id: 1, 
    nome: 'Corte e Costura', 
    categoria: 'Artesanato e Ofícios',
    professor: 'Maria Joaquina', 
    horario: 'Seg/Qua - 14:00 às 16:00',
    inscritos: 0,
    vagas: 30,
    status: 'Ativo',
    cor: '#ec4899',
    turmas: []
  },
  { 
    id: 2, 
    nome: 'Informática Básica', 
    categoria: 'Educação e Tecnologia',
    professor: 'Carlos Eduardo', 
    horario: 'Ter/Qui - 09:00 às 11:00',
    inscritos: 0,
    vagas: 20,
    status: 'Ativo',
    cor: '#3b82f6',
    turmas: []
  },
  { 
    id: 3, 
    nome: 'Natação', 
    categoria: 'Esporte',
    professor: 'Ana Clara', 
    horario: 'Sexta - 14:00 às 17:00',
    inscritos: 0,
    vagas: 30,
    status: 'Ativo',
    cor: '#eab308',
    turmas: []
  },
  { 
    id: 4, 
    nome: 'Inglês Instrumental', 
    categoria: 'Educação e Tecnologia',
    professor: 'Roberto Carlos', 
    horario: 'Seg/Qua - 19:00 às 20:30',
    inscritos: 0,
    vagas: 25,
    status: 'Ativo',
    cor: '#10b981',
    turmas: []
  },
  { 
    id: 5, 
    nome: 'Hidroginástica', 
    categoria: 'Esporte',
    professor: 'Dona Benta', 
    horario: 'Sábado - 09:00 às 12:00',
    inscritos: 0,
    vagas: 15,
    status: 'Ativo',
    cor: '#f97316',
    turmas: []
  },
  { id: 6, nome: 'Psicologia', categoria: 'Saúde', professor: 'A definir', horario: 'A definir', inscritos: 0, vagas: 20, status: 'Ativo', cor: '#06b6d4', turmas: [] },
  { id: 7, nome: 'Psicopedagogia', categoria: 'Saúde', professor: 'A definir', horario: 'A definir', inscritos: 0, vagas: 20, status: 'Ativo', cor: '#06b6d4', turmas: [] },
  { id: 8, nome: 'Neuropsicologia', categoria: 'Saúde', professor: 'A definir', horario: 'A definir', inscritos: 0, vagas: 20, status: 'Ativo', cor: '#06b6d4', turmas: [] },
  { id: 9, nome: 'Fisioterapia', categoria: 'Saúde', professor: 'A definir', horario: 'A definir', inscritos: 0, vagas: 20, status: 'Ativo', cor: '#06b6d4', turmas: [] },
  { id: 10, nome: 'Clínico Geral', categoria: 'Saúde', professor: 'A definir', horario: 'A definir', inscritos: 0, vagas: 20, status: 'Ativo', cor: '#06b6d4', turmas: [] },
  { id: 11, nome: 'Ortopedia', categoria: 'Saúde', professor: 'A definir', horario: 'A definir', inscritos: 0, vagas: 20, status: 'Ativo', cor: '#06b6d4', turmas: [] },
  { id: 12, nome: 'Pediatria', categoria: 'Saúde', professor: 'A definir', horario: 'A definir', inscritos: 0, vagas: 20, status: 'Ativo', cor: '#06b6d4', turmas: [] }
];

const getLocalCursos = () => {
  try {
    const raw = localStorage.getItem('abn_cursos');
    if (raw !== null) return JSON.parse(raw);
  } catch {}
  return [];
};

export { getLocalCursos };

const setLocalCursos = (cursos) => {
  try {
    localStorage.setItem('abn_cursos', JSON.stringify(cursos));
  } catch {}
};

const normalizeCurso = (c) => {
  let turmas = [];
  if (Array.isArray(c.turmas)) {
    turmas = c.turmas;
  } else if (typeof c.turmas === 'string') {
    try {
      const parsed = JSON.parse(c.turmas);
      if (Array.isArray(parsed)) turmas = parsed;
    } catch {}
  }
  const vagas = Number(c.vagas) || 30;
  const inscritos = turmas.length;
  let status = c.status || 'Ativo';
  if (status !== 'Pausado') {
    status = inscritos >= vagas ? 'Lotado' : 'Ativo';
  }
  return {
    ...c,
    turmas,
    vagas,
    inscritos,
    status
  };
};

export const cursosService = {
  async getAll() {
    // Se o cache local já foi inicializado (chave existe no localStorage), usar como fonte da verdade
    const cacheRaw = localStorage.getItem('abn_cursos');
    if (cacheRaw !== null) {
      try {
        const parsed = JSON.parse(cacheRaw);
        return Array.isArray(parsed) ? parsed.map(normalizeCurso) : [];
      } catch {}
    }

    try {
      const { data, error } = await supabase
        .from('cursos')
        .select('*')
        .order('nome', { ascending: true });

      if (error || !data || data.length === 0) {
        setLocalCursos(INITIAL_CURSOS);
        return INITIAL_CURSOS.map(normalizeCurso);
      }
      const normalizados = data.map(normalizeCurso);
      setLocalCursos(normalizados);
      return normalizados;
    } catch {
      setLocalCursos(INITIAL_CURSOS);
      return INITIAL_CURSOS.map(normalizeCurso);
    }
  },

  async save(curso) {
    const turmas = Array.isArray(curso.turmas) ? curso.turmas : [];
    const vagas = Number(curso.vagas) || 30;
    const inscritos = turmas.length;
    let status = curso.status || 'Ativo';
    if (status !== 'Pausado') {
      status = inscritos >= vagas ? 'Lotado' : 'Ativo';
    }

    const payload = {
      nome: curso.nome,
      categoria: curso.categoria,
      professor: curso.professor,
      horario: curso.horario,
      inscritos: inscritos,
      vagas: vagas,
      status: status,
      cor: curso.cor || '#3b82f6',
      turmas: turmas
    };

    const local = getLocalCursos();
    const cursoNormalizado = {
      ...curso,
      ...payload,
      id: curso.id || Date.now()
    };
    const index = local.findIndex(c => String(c.id) === String(curso.id));
    let updatedLocal;
    if (index >= 0) {
      updatedLocal = [...local];
      updatedLocal[index] = cursoNormalizado;
    } else {
      updatedLocal = [cursoNormalizado, ...local];
    }
    setLocalCursos(updatedLocal);

    try {
      if (curso.id && typeof curso.id === 'number' && curso.id < 1000000000) {
        payload.id = curso.id;
      }
      const { data, error } = await supabase
        .from('cursos')
        .upsert(payload)
        .select();

      if (error) throw error;
      const salvo = (data && data[0]) ? normalizeCurso(data[0]) : cursoNormalizado;
      const finalLocal = updatedLocal.map(c => (String(c.id) === String(curso.id) || String(c.id) === String(salvo.id)) ? salvo : c);
      setLocalCursos(finalLocal);
      return salvo;
    } catch (err) {
      console.warn('[Supabase] Aviso ao salvar curso no banco (salvo no cache local):', err);
      return cursoNormalizado;
    }
  },

  async delete(id) {
    const local = getLocalCursos();
    const filtered = local.filter(c => String(c.id) !== String(id));
    setLocalCursos(filtered);

    try {
      const { error } = await supabase.from('cursos').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('[Supabase] Erro ao excluir curso no banco:', err);
      return true;
    }
  }
};

// ==========================================
// USUÁRIOS E CONTAS DE ACESSO
// ==========================================

export const INITIAL_USUARIOS = [
  {
    id: 1,
    nome: 'Administrador Geral',
    email: 'admin@boasnovas.com',
    senha: '784912',
    cargo: 'admin',
    especialidade: 'Direção Geral',
    telefone: '(11) 99999-0000',
    ativo: true
  },
  {
    id: 2,
    nome: 'Dr. João Silva',
    email: 'joao.silva@boasnovas.com',
    senha: '123456',
    cargo: 'medico',
    especialidade: 'Clínico Geral',
    telefone: '(11) 99999-1111',
    ativo: true
  },
  {
    id: 3,
    nome: 'Dra. Maria Souza',
    email: 'maria.souza@boasnovas.com',
    senha: '123456',
    cargo: 'medico',
    especialidade: 'Pediatria',
    telefone: '(11) 98888-2222',
    ativo: true
  },
  {
    id: 4,
    nome: 'Dra. Ana Clara',
    email: 'ana.clara@boasnovas.com',
    senha: '123456',
    cargo: 'medico',
    especialidade: 'Psicologia',
    telefone: '(11) 97777-3333',
    ativo: true
  },
  {
    id: 5,
    nome: 'Dr. Roberto Carlos',
    email: 'roberto.carlos@boasnovas.com',
    senha: '123456',
    cargo: 'medico',
    especialidade: 'Fisioterapia',
    telefone: '(11) 96666-4444',
    ativo: true
  },
  {
    id: 6,
    nome: 'Dra. Silvia Santos',
    email: 'silvia.santos@boasnovas.com',
    senha: '123456',
    cargo: 'medico',
    especialidade: 'Fisioterapia',
    telefone: '(11) 95555-5555',
    ativo: true
  },
  {
    id: 7,
    nome: 'Gestão Financeira',
    email: 'financeiro@boasnovas.com',
    senha: '123456',
    cargo: 'financeiro',
    especialidade: 'Controladoria',
    telefone: '(11) 94444-0000',
    ativo: true
  }
];

const getLocalUsuarios = () => {
  try {
    const raw = localStorage.getItem('abn_usuarios');
    if (raw) return JSON.parse(raw);
  } catch {}
  return INITIAL_USUARIOS;
};

const setLocalUsuarios = (users) => {
  try {
    localStorage.setItem('abn_usuarios', JSON.stringify(users));
  } catch {}
};

export const usuariosService = {
  async getAll() {
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .order('id', { ascending: true });

      if (error || !data || data.length === 0) {
        return getLocalUsuarios();
      }
      // Sincroniza cache local com o banco
      setLocalUsuarios(data);
      return data;
    } catch {
      return getLocalUsuarios();
    }
  },

  async create(user) {
    const localList = getLocalUsuarios();
    const payload = {
      nome: user.nome.trim(),
      email: user.email.trim().toLowerCase(),
      senha: user.senha || '123456',
      cargo: user.cargo || 'medico', // 'admin' | 'medico' | 'financeiro'
      profissional_id: user.profissional_id || null,
      especialidade: user.especialidade || null,
      telefone: user.telefone || null,
      ativo: user.ativo !== undefined ? user.ativo : true
    };

    let savedUser = { ...payload, id: Date.now() };

    try {
      const { data, error } = await supabase
        .from('usuarios')
        .insert(payload)
        .select();

      if (!error && data && data[0]) {
        savedUser = data[0];
      }
    } catch (err) {
      console.warn('[Supabase] Falha ao gravar usuario no banco (fallback local ativado):', err);
    }

    const updatedList = [savedUser, ...localList.filter(u => u.email !== savedUser.email)];
    setLocalUsuarios(updatedList);

    // Se o usuário criado for do tipo 'medico', cadastra ou sincroniza automaticamente como Profissional
    if (payload.cargo === 'medico') {
      try {
        await profissionaisService.save({
          nome: payload.nome,
          especialidade: payload.especialidade || 'Clínico Geral',
          telefone: payload.telefone || null,
          status: 'Ativo'
        });
      } catch (pErr) {
        console.warn('Erro ao sincronizar médico na tabela de profissionais:', pErr);
      }
    }

    return savedUser;
  },

  async delete(id) {
    try {
      await supabase.from('usuarios').delete().eq('id', id);
    } catch {}
    const local = getLocalUsuarios().filter(u => u.id !== id);
    setLocalUsuarios(local);
    return true;
  },

  async authenticate(emailOrName, senha) {
    const termo = (emailOrName || '').trim().toLowerCase();
    
    // Tenta primeiro no Supabase
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .or(`email.ilike.${termo},nome.ilike.%${termo}%`)
        .eq('senha', senha)
        .eq('ativo', true)
        .limit(1);

      if (!error && data && data.length > 0) {
        return { success: true, user: data[0] };
      }
    } catch {}

    // Fallback no cache local e usuários pré-configurados
    const all = getLocalUsuarios();
    const found = all.find(
      u => (u.email.toLowerCase() === termo || u.nome.toLowerCase().includes(termo)) && u.senha === senha
    );

    if (found) {
      return { success: true, user: found };
    }

    // Suporte às senhas mestras legadas
    if (senha === '784912') {
      return {
        success: true,
        user: { id: 999, nome: 'Administrador Master', email: 'admin@boasnovas.com', cargo: 'admin', especialidade: 'Diretoria' }
      };
    }
    if (senha === '123') {
      return {
        success: true,
        user: { id: 998, nome: 'Operador Padrão', email: 'operador@boasnovas.com', cargo: 'admin', especialidade: 'Geral' }
      };
    }

    return { success: false, message: 'E-mail/usuário ou senha inválidos.' };
  }
};

// ==========================================
// PRONTUÁRIOS E HISTÓRICO CLÍNICO
// ==========================================

export const INITIAL_PRONTUARIOS = [
  {
    id: 1,
    consulta_id: 4,
    paciente_nome: 'ROBERTO ALVES',
    paciente_id: 4,
    medico_nome: 'Dr. João Silva',
    data_atendimento: '2026-08-02',
    hora_atendimento: '10:30',
    queixa_principal: 'Cefaleia tensional e cansaço recorrente',
    diagnostico: 'Cefaleia tensional associada a sobrecarga postural e estresse',
    prescricao: 'Dipirona 500mg (1 comprimido a cada 6h se dor); Hidratação regular (2L água/dia); Pausas ativas no trabalho',
    observacoes: 'Paciente orientado a retornar caso haja persistência após 10 dias.',
    status: 'Concluído'
  },
  {
    id: 2,
    consulta_id: 1,
    paciente_nome: 'MARIA APARECIDA DA SILVA',
    paciente_id: 1,
    medico_nome: 'Dr. João Silva',
    data_atendimento: '2026-07-15',
    hora_atendimento: '14:00',
    queixa_principal: 'Check-up anual de rotina',
    diagnostico: 'Sem alterações clínicas significativas detectadas no exame físico',
    prescricao: 'Solicitado hemograma completo, perfil lipídico e glicemia de jejum',
    observacoes: 'Retorno agendado para apresentação dos resultados de exames.',
    status: 'Concluído'
  }
];

const getLocalProntuarios = () => {
  try {
    const raw = localStorage.getItem('abn_prontuarios');
    if (raw) return JSON.parse(raw);
  } catch {}
  return INITIAL_PRONTUARIOS;
};

const setLocalProntuarios = (records) => {
  try {
    localStorage.setItem('abn_prontuarios', JSON.stringify(records));
  } catch {}
};

export const prontuariosService = {
  async getAll() {
    try {
      const { data, error } = await supabase
        .from('prontuarios')
        .select('*')
        .order('id', { ascending: false });

      if (error || !data || data.length === 0) {
        return getLocalProntuarios();
      }
      setLocalProntuarios(data);
      return data;
    } catch {
      return getLocalProntuarios();
    }
  },

  async getByPaciente(pacienteNome) {
    if (!pacienteNome) return [];
    try {
      const { data, error } = await supabase
        .from('prontuarios')
        .select('*')
        .ilike('paciente_nome', `%${pacienteNome.trim()}%`)
        .order('id', { ascending: false });

      if (!error && data && data.length > 0) return data;
    } catch {}

    const local = getLocalProntuarios();
    return local.filter(p => (p.paciente_nome || '').toLowerCase().includes(pacienteNome.trim().toLowerCase()));
  },

  async getByMedico(medicoNome) {
    if (!medicoNome) return [];
    try {
      const { data, error } = await supabase
        .from('prontuarios')
        .select('*')
        .ilike('medico_nome', `%${medicoNome.trim()}%`)
        .order('id', { ascending: false });

      if (!error && data && data.length > 0) return data;
    } catch {}

    const local = getLocalProntuarios();
    return local.filter(p => (p.medico_nome || '').toLowerCase().includes(medicoNome.trim().toLowerCase()));
  },

  async save(prontuario) {
    const payload = {
      consulta_id: prontuario.consulta_id || null,
      paciente_nome: prontuario.paciente_nome,
      paciente_id: prontuario.paciente_id || null,
      medico_nome: prontuario.medico_nome,
      medico_id: prontuario.medico_id || null,
      data_atendimento: prontuario.data_atendimento || new Date().toISOString().split('T')[0],
      hora_atendimento: prontuario.hora_atendimento || new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      queixa_principal: prontuario.queixa_principal || '',
      diagnostico: prontuario.diagnostico || '',
      prescricao: prontuario.prescricao || '',
      observacoes: prontuario.observacoes || '',
      status: prontuario.status || 'Concluído'
    };

    let result = { ...payload, id: prontuario.id || Date.now() };

    try {
      const { data, error } = await supabase
        .from('prontuarios')
        .upsert(payload)
        .select();

      if (!error && data && data[0]) {
        result = data[0];
      }
    } catch (err) {
      console.warn('[Supabase] Falha ao salvar prontuario no banco (salvo localmente):', err);
    }

    const local = getLocalProntuarios();
    const updated = [result, ...local.filter(p => p.id !== result.id)];
    setLocalProntuarios(updated);
    return result;
  }
};

// ==========================================
// TESTE DE CONEXÃO E STATUS GERAL
// ==========================================

export const checkDatabaseStatus = async () => {
  const statusSummary = {
    connected: false,
    tablesCreated: false,
    tables: {},
    message: ''
  };

  try {
    const tablesToCheck = ['socios', 'faturas', 'profissionais', 'consultas', 'cursos', 'usuarios', 'prontuarios'];
    let allOk = true;

    for (const t of tablesToCheck) {
      try {
        const { count, error } = await supabase
          .from(t)
          .select('*', { count: 'exact', head: true });

        if (error) {
          statusSummary.tables[t] = { ok: false, error: error.message };
          allOk = false;
        } else {
          statusSummary.tables[t] = { ok: true, count: count || 0 };
        }
      } catch (err) {
        statusSummary.tables[t] = { ok: false, error: err.message };
        allOk = false;
      }
    }

    statusSummary.connected = true;
    statusSummary.tablesCreated = allOk;
    statusSummary.sociosCount = statusSummary.tables.socios?.count || 0;
    statusSummary.message = allOk
      ? 'Banco Supabase 100% conectado com todas as 7 tabelas operacionais!'
      : 'Banco Supabase online! Algumas tabelas adicionais ainda precisam ser criadas via SQL Editor.';

    return statusSummary;
  } catch (err) {
    return {
      connected: false,
      tablesCreated: false,
      tables: {},
      message: err.message
    };
  }
};

// ==========================================
// SERVIÇO DE RESET / INICIAR SISTEMA DO ZERO
// ==========================================

export const systemService = {
  isCleanMode() {
    try {
      return localStorage.getItem('abn_sistema_limpo') === 'true';
    } catch {
      return false;
    }
  },

  async resetAll() {
    try {
      // 1. Apaga agendamentos de teste
      await supabase.from('consultas').delete().gte('id', 0);
    } catch {}
    try {
      // 2. Apaga faturas antigas
      await supabase.from('faturas').delete().gte('num_ordem', 0);
    } catch {}
    try {
      // 3. Apaga sócios antigos de demonstração
      await supabase.from('socios').delete().gte('id', 0);
    } catch {}
    try {
      // 4. Apaga prontuários
      await supabase.from('prontuarios').delete().gte('id', 0);
    } catch {}

    try {
      localStorage.setItem('abn_sistema_limpo', 'true');
      localStorage.setItem('abn_socios', JSON.stringify([]));
      localStorage.setItem('abn_profissionais', JSON.stringify([]));
      localStorage.removeItem('abn_prontuarios');
      localStorage.removeItem('abn_cursos');
    } catch {}

    return true;
  }
};

