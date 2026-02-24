const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Error: Faltan variables de entorno.');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log('Probando conexión a Supabase...');
  console.log('URL:', supabaseUrl);

  // 1. Intentar leer la tabla documents
  const { data: docs, error: docError } = await supabase
    .from('documents')
    .select('count', { count: 'exact', head: true });

  if (docError) console.error('❌ Error en documents:', docError.message);
  else console.log('✅ Tabla documents: OK');

  // 2. Intentar leer la tabla document_embeddings
  const { data: emb, error: embError } = await supabase
    .from('document_embeddings')
    .select('count', { count: 'exact', head: true });

  if (embError) {
    console.error('❌ Error en document_embeddings:', embError.message);
    console.log('   (Esto confirma que la tabla no existe o no es accesible)');
  } else {
    console.log('✅ Tabla document_embeddings: OK');
  }
}

testConnection();
