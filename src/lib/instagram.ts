const GRAPH_API_VERSION = "v21.0";

/**
 * A oEmbed do Instagram sempre retorna a capa (primeira foto) do post, mesmo
 * quando o post tem varias fotos. Usamos isso para fixar a miniatura exibida
 * no carrossel da home, em vez do widget interativo (que deixa a pessoa
 * arrastar entre as fotos do post).
 *
 * Exige INSTAGRAM_OEMBED_TOKEN (um App Access Token da Meta, formato
 * "appid|appsecret"). Sem o token, retorna null e quem chamar cai no embed
 * interativo normal.
 */
export async function fetchInstagramThumbnail(postUrl: string): Promise<string | null> {
  const token = process.env.INSTAGRAM_OEMBED_TOKEN;
  if (!token) return null;

  try {
    const endpoint = new URL(`https://graph.facebook.com/${GRAPH_API_VERSION}/instagram_oembed`);
    endpoint.searchParams.set("url", postUrl);
    endpoint.searchParams.set("access_token", token);

    const response = await fetch(endpoint.toString());
    if (!response.ok) {
      console.error(`oEmbed do Instagram falhou (${response.status}) para ${postUrl}`);
      return null;
    }

    const data = (await response.json()) as { thumbnail_url?: string };
    return data.thumbnail_url ?? null;
  } catch (error) {
    console.error("Falha ao buscar a miniatura do Instagram:", error);
    return null;
  }
}
