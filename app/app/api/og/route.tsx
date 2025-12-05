
import { ImageResponse } from '@vercel/og';

export const runtime = 'edge';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const prompt = searchParams.get('prompt') ?? 'あなたの運勢';
    const olderBrotherResult = searchParams.get('older') ?? '大吉';
    const youngerBrotherResult = searchParams.get('younger') ?? '吉';

    const font400 = await fetch(new URL('https://fonts.gstatic.com/s/notosansjp/v36/-F62fjtqLzI2JPCgQBnw7HFyzsdmKu_u.woff', import.meta.url)).then(res => res.arrayBuffer());
    const font700 = await fetch(new URL('https://fonts.gstatic.com/s/notosansjp/v36/-F6pfjtqLzI2JPCgQBnw7HFq6xBIgA.woff', import.meta.url)).then(res => res.arrayBuffer());


    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FFF8F7', // primary-white
            fontFamily: '"Noto Sans JP"',
            color: '#402626', // foreground
            padding: '60px',
          }}
        >
          <h1 style={{ fontSize: 60, color: '#F06342', marginBottom: 30 }}>じぇみくじ</h1>
          <p style={{ fontSize: 32, textAlign: 'center', marginBottom: 40 }}>
            {prompt}
          </p>
          <div style={{ display: 'flex', justifyContent: 'space-around', width: '100%' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 40px', borderRadius: '10px', backgroundColor: 'rgba(255, 229, 210, 0.8)' }}>
              <p style={{ fontSize: 28, margin: 0, color: '#8C4B3D' }}>兄</p>
              <p style={{ fontSize: 80, margin: '10px 0', color: '#F06342' }}>{olderBrotherResult}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '20px 40px', borderRadius: '10px', backgroundColor: '#21294A', color: '#E3E6F2' }}>
              <p style={{ fontSize: 28, margin: 0 }}>弟</p>
              <p style={{ fontSize: 80, margin: '10px 0' }}>{youngerBrotherResult}</p>
            </div>
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
        fonts: [
          {
            name: 'Noto Sans JP',
            data: font400,
            style: 'normal',
            weight: 400,
          },
          {
            name: 'Noto Sans JP',
            data: font700,
            style: 'normal',
            weight: 700,
          }
        ],
      },
    );
  } catch (e: any) {
    console.log(`${e.message}`);
    return new Response(`Failed to generate the image`, {
      status: 500,
    });
  }
}
