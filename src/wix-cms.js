import { items } from '@wix/data';
import { createClient, OAuthStrategy } from '@wix/sdk';

const collectionId = 'Brinquedos';
const reformasCollectionId = 'Reformas';
const clientId = import.meta.env.VITE_WIX_CLIENT_ID;
let wixClient;

const getField = (record, ...keys) => {
  for (const key of keys) {
    const value = record[key];
    if (value !== undefined && value !== null && value !== '') return value;
  }
  return '';
};

const imageUrl = (value) => {
  const source = typeof value === 'string'
    ? value
    : value?.url || value?.src || '';

  if (/^https?:\/\//i.test(source)) return source;

  if (source.startsWith('wix:image://v1/')) {
    const mediaId = source.slice('wix:image://v1/'.length).split(/[\/#?]/)[0];
    return mediaId ? `https://static.wixstatic.com/media/${encodeURIComponent(mediaId)}` : '';
  }

  return '';
};

const mapProduct = (item) => {
  const record = item?.data && typeof item.data === 'object' ? item.data : item;
  const title = getField(record, 'title', 'Title');

  if (typeof title !== 'string' || !title.trim()) {
    throw new Error('A coleção Brinquedos contém um item sem título.');
  }

  const rawOrder = getField(record, 'ordem', 'order', 'Order');
  const order = rawOrder === '' ? null : Number(rawOrder);
  const rawValue = String(getField(record, 'valor', 'Valor') || '').trim();
  const value = !rawValue || /^solicitar orçamento$/i.test(rawValue)
    ? 'Valor sob consulta'
    : rawValue;

  return {
    id: String(item?._id || item?.id || record._id || record.ID || getField(record, 'slug', 'Slug') || title),
    nome: title.trim(),
    descricao: String(getField(record, 'description', 'Description') || ''),
    categoria: String(getField(record, 'categoria', 'Categoria') || ''),
    imagem: imageUrl(getField(record, 'image', 'Image')),
    alt: String(getField(record, 'imagem_alt', 'Image Alt Text', 'imageAltText') || title),
    valor: value,
    ordem: Number.isFinite(order) ? order : null,
  };
};

const mapReforma = (item) => {
  const record = item?.data && typeof item.data === 'object' ? item.data : item;
  const title = String(getField(record, 'title', 'Title', 'titulo', 'Titulo')).trim();
  const image = imageUrl(getField(record, 'image', 'Image', 'foto', 'Foto'));

  if (!title) {
    throw new Error('A coleção Reformas contém um item sem título.');
  }
  if (!image) {
    throw new Error(`O registro "${title}" da coleção Reformas não tem uma imagem válida.`);
  }

  const rawOrder = getField(record, 'ordem', 'order', 'Order');
  const order = rawOrder === '' ? null : Number(rawOrder);
  const comparacao = title.match(/^Imagem\s*(\d+)\s*(Antes|Depois)$/i);

  return {
    id: String(item?._id || item?.id || record._id || title),
    titulo: title,
    imagem: image,
    alt: String(getField(record, 'imagem_alt', 'Image Alt Text', 'imageAltText') || title).trim(),
    legenda: String(getField(record, 'description', 'Description', 'legenda', 'Legenda') || '').trim(),
    comparacao: comparacao ? {
      id: comparacao[1],
      etapa: comparacao[2].toLowerCase(),
    } : null,
    ordem: Number.isFinite(order) ? order : null,
  };
};

const getWixClient = () => {
  if (!clientId) {
    throw new Error('Configure VITE_WIX_CLIENT_ID no arquivo .env.local.');
  }

  if (!wixClient) {
    wixClient = createClient({
      modules: { items },
      auth: OAuthStrategy({ clientId }),
    });
  }

  return wixClient;
};

export async function carregarBrinquedosWix() {
  const result = await getWixClient().items
    .query(collectionId)
    .limit(100)
    .find();

  const brinquedos = result.items.map(mapProduct);

  if (brinquedos.every((brinquedo) => brinquedo.ordem !== null)) {
    brinquedos.sort((a, b) => a.ordem - b.ordem);
  }

  return brinquedos;
}

export async function carregarReformasWix() {
  const result = await getWixClient().items
    .query(reformasCollectionId)
    .limit(100)
    .find();

  const reformas = result.items
    .filter((item) => {
      const record = item?.data && typeof item.data === 'object' ? item.data : item;
      const title = String(getField(record, 'title', 'Title', 'titulo', 'Titulo')).trim();
      const image = getField(record, 'image', 'Image', 'foto', 'Foto');
      return title || image;
    })
    .map(mapReforma);

  if (reformas.every((reforma) => reforma.ordem !== null)) {
    reformas.sort((a, b) => a.ordem - b.ordem);
  }

  return reformas;
}
