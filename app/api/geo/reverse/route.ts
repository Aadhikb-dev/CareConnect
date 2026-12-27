import { NextRequest, NextResponse } from 'next/server';
import { calculateHaversineDistance } from '@/lib/geo';

// Local master reference points for nearest-locality fallback
const BENGALURU_REFERENCE_POINTS = [
  { name: 'Jayanagar 4th Block', address: '4th Block, Jayanagar, Bengaluru, Karnataka 560011', lat: 12.9299, lng: 77.585 },
  { name: 'Koramangala 5th Block', address: '5th Block, Koramangala, Bengaluru, Karnataka 560095', lat: 12.9352, lng: 77.6186 },
  { name: 'Indiranagar 100ft Road', address: '100ft Road, Indiranagar, Bengaluru, Karnataka 560038', lat: 12.9784, lng: 77.6408 },
  { name: 'BTM Layout 2nd Stage', address: '2nd Stage, BTM Layout, Bengaluru, Karnataka 560076', lat: 12.9166, lng: 77.6101 },
  { name: 'HSR Layout Sector 1', address: 'Sector 1, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.9121, lng: 77.6446 },
  { name: 'Whitefield ITPL', address: 'ITPL Main Road, Whitefield, Bengaluru, Karnataka 560066', lat: 12.9856, lng: 77.7312 },
  { name: 'Electronic City Phase 1', address: 'Phase 1, Electronic City, Bengaluru, Karnataka 560100', lat: 12.8399, lng: 77.677 },
  { name: 'Marathahalli Bridge', address: 'Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037', lat: 12.9591, lng: 77.6974 },
  { name: 'Bellandur EcoSpace', address: 'Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103', lat: 12.926, lng: 77.6762 },
  { name: 'Sarjapur Road', address: 'Sarjapur Main Road, Doddakannelli, Bengaluru, Karnataka 560035', lat: 12.9103, lng: 77.6836 },
  { name: 'Hebbal Flyover', address: 'Hebbal, Bellary Road, Bengaluru, Karnataka 560024', lat: 13.0358, lng: 77.597 },
  { name: 'Yelahanka New Town', address: 'Yelahanka New Town, Bengaluru, Karnataka 560064', lat: 13.0998, lng: 77.5963 },
  { name: 'Malleshwaram 8th Cross', address: '8th Cross, Malleshwaram, Bengaluru, Karnataka 560003', lat: 13.0031, lng: 77.5702 },
  { name: 'Rajajinagar 1st Block', address: '1st Block, Rajajinagar, Bengaluru, Karnataka 560010', lat: 12.9982, lng: 77.553 },
  { name: 'Vijayanagar', address: 'Vijayanagar, Bengaluru, Karnataka 560040', lat: 12.9716, lng: 77.5362 },
  { name: 'Basavanagudi Gandhi Bazaar', address: 'Gandhi Bazaar, Basavanagudi, Bengaluru, Karnataka 560004', lat: 12.9431, lng: 77.5739 },
  { name: 'Banashankari 2nd Stage', address: '2nd Stage, Banashankari, Bengaluru, Karnataka 560070', lat: 12.9254, lng: 77.5678 },
  { name: 'JP Nagar 6th Phase', address: '6th Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.8988, lng: 77.5779 },
  { name: 'Rajarajeshwari Nagar (RR Nagar)', address: 'RR Nagar Ideal Homes, Bengaluru, Karnataka 560098', lat: 12.9245, lng: 77.5185 },
  { name: 'Kengeri Satellite Town', address: 'Kengeri Satellite Town, Bengaluru, Karnataka 560060', lat: 12.9145, lng: 77.4845 },
  { name: 'Peenya Industrial Area', address: 'Peenya, Bengaluru, Karnataka 560058', lat: 13.0285, lng: 77.5256 },
  { name: 'Yeshwanthpur', address: 'Yeshwanthpur, Bengaluru, Karnataka 560022', lat: 13.0235, lng: 77.5489 },
  { name: 'MG Road', address: 'MG Road, Central Bengaluru, Karnataka 560001', lat: 12.9756, lng: 77.6066 },
  { name: 'Majestic Kempegowda Bus Station', address: 'Majestic, Bengaluru, Karnataka 560009', lat: 12.9772, lng: 77.5714 },
  { name: 'KR Puram', address: 'KR Puram, Old Madras Road, Bengaluru, Karnataka 560036', lat: 13.0012, lng: 77.6985 },
  { name: 'Kalyan Nagar / HRBR', address: 'HRBR Layout, Kalyan Nagar, Bengaluru, Karnataka 560043', lat: 13.0232, lng: 77.6432 },
  { name: 'Nagawara Manyata Tech Park', address: 'Outer Ring Road, Nagawara, Bengaluru, Karnataka 560045', lat: 13.0489, lng: 77.6212 },
  { name: 'Thanisandra', address: 'Thanisandra Main Road, Bengaluru, Karnataka 560077', lat: 13.0545, lng: 77.6321 },
  { name: 'Bannerghatta Road Arekere', address: 'Arekere, Bannerghatta Road, Bengaluru, Karnataka 560076', lat: 12.8872, lng: 77.5979 },
  { name: 'Hulimavu Gottigere', address: 'Hulimavu, Bannerghatta Road, Bengaluru, Karnataka 560076', lat: 12.8794, lng: 77.5991 },
  { name: 'Uttarahalli', address: 'Uttarahalli Main Road, Bengaluru, Karnataka 560061', lat: 12.9045, lng: 77.5456 },
  { name: 'Nagarbhavi', address: 'Nagarbhavi 2nd Stage, Bengaluru, Karnataka 560072', lat: 12.9589, lng: 77.5034 },
  { name: 'Vidyaranyapura', address: 'Vidyaranyapura, Bengaluru, Karnataka 560097', lat: 13.0789, lng: 77.5585 },
  { name: 'Sahakar Nagar', address: 'Sahakar Nagar, Hebbal, Bengaluru, Karnataka 560092', lat: 13.0612, lng: 77.5912 },
  { name: 'Kempegowda International Airport (BLR)', address: 'Devanahalli, Bengaluru, Karnataka 560300', lat: 13.1986, lng: 77.7066 },
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const latStr = searchParams.get('lat');
    const lngStr = searchParams.get('lng');

    if (!latStr || !lngStr) {
      return NextResponse.json({ success: false, error: 'lat and lng parameters are required' }, { status: 400 });
    }

    const lat = parseFloat(latStr);
    const lng = parseFloat(lngStr);

    if (isNaN(lat) || isNaN(lng)) {
      return NextResponse.json({ success: false, error: 'Invalid coordinates' }, { status: 400 });
    }

    // 1. Try Nominatim with server-side User-Agent & timeout
    try {
      const osmRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=17&addressdetails=1`,
        {
          headers: {
            'User-Agent': 'CareConnect-Community-Platform/2.0 (assistance@careconnect.org)',
            'Accept-Language': 'en',
          },
          signal: AbortSignal.timeout(3000),
        }
      );

      if (osmRes.ok) {
        const data = await osmRes.json();
        if (data && data.display_name) {
          const parts = data.display_name.split(',').map((s: string) => s.trim()).filter(Boolean);
          const cleanAddr = parts.slice(0, 5).join(', ');
          return NextResponse.json({
            success: true,
            address: cleanAddr,
            full_name: data.display_name,
            lat,
            lng,
            source: 'nominatim',
          });
        }
      }
    } catch {
      // Nominatim failed or timed out, proceed to nearest reference point
    }

    // 2. Intelligent Nearest-Locality Fallback using Haversine calculation
    let closestLoc = BENGALURU_REFERENCE_POINTS[0];
    let minDistance = Infinity;

    for (const ref of BENGALURU_REFERENCE_POINTS) {
      const dist = calculateHaversineDistance({ latitude: lat, longitude: lng }, { latitude: ref.lat, longitude: ref.lng });
      if (dist < minDistance) {
        minDistance = dist;
        closestLoc = ref;
      }
    }

    const fallbackAddr = minDistance <= 1.5
      ? `${closestLoc.name}, Bengaluru, Karnataka`
      : `Near ${closestLoc.name} (~${minDistance.toFixed(1)} km), Bengaluru, Karnataka`;

    return NextResponse.json({
      success: true,
      address: fallbackAddr,
      lat,
      lng,
      source: 'local_nearest',
      distanceKm: minDistance,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
