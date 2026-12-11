// Aluno 32: Feira Orgânica & Produtores
require('dotenv').config();
const express = require('express');
const supabase = require('./scr/config/supabaseClient');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// GET /organicos - Lista produtos orgânicos verificados (com filtro opcional por categoria)
app.get('/organicos', async (req, res) => {
  try {
    const { categoria } = req.query;

    let query = supabase
      .from('produtos_organicos')
      .select('*')
      .eq('verificado', true);

    // Filtro opcional por categoria (ex: ?categoria=fruta ou ?categoria=verdura)
    if (categoria) {
      query = query.eq('categoria', categoria);
    }

    const { data, error } = await query.order('id', { ascending: true });

    if (error) {
      return res.status(500).json({ erro: 'Erro ao consultar os produtos orgânicos' });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ erro: 'Falha interna no servidor' });
  }
});

// Rota alternativa mantida para compatibilidade com verificados
app.get('/organicos/verificados', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('produtos_organicos')
      .select('*')
      .eq('verificado', true);

    if (error) {
      return res.status(500).json({ erro: 'Erro ao consultar produtos verificados' });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ erro: 'Falha interna no servidor' });
  }
});

// GET /organicos/:id - Busca um produto orgânico específico por ID
app.get('/organicos/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('produtos_organicos')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error?.code === 'PGRST116' || !data) {
      return res.status(404).json({ erro: 'Produto orgânico não encontrado' });
    }

    if (error) {
      return res.status(500).json({ erro: 'Erro ao consultar o produto' });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res.status(500).json({ erro: 'Falha interna no servidor' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor da Feira Orgânica rodando na porta ${PORT}`);
  console.log(`📡 Endpoints disponíveis: http://localhost:${PORT}/organicos`);
});
