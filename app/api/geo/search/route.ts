import { NextRequest, NextResponse } from 'next/server';

// Comprehensive master landmark, locality, and PIN code index for Bengaluru & vicinity
const BENGALURU_MASTER_LOCATIONS: {
  name: string;
  address: string;
  lat: number;
  lng: number;
  tags?: string[];
  pincode?: string;
}[] = [
  // --- South Bengaluru: Jayanagar & Basavanagudi & JP Nagar ---
  { name: 'Jayanagar 4th Block', address: '4th Block, Jayanagar, Bengaluru, Karnataka 560011', lat: 12.9299, lng: 77.585, pincode: '560011', tags: ['jayanagar', '4th block', 'south bangalore', 'bda complex'] },
  { name: 'Jayanagar 1st Block', address: '1st Block, Jayanagar, Bengaluru, Karnataka 560011', lat: 12.9412, lng: 77.5898, pincode: '560011', tags: ['jayanagar', 'ashoka pillar', 'siddapura'] },
  { name: 'Jayanagar 2nd Block', address: '2nd Block, Jayanagar, Bengaluru, Karnataka 560011', lat: 12.9378, lng: 77.5865, pincode: '560011', tags: ['jayanagar', 'madhavan park'] },
  { name: 'Jayanagar 3rd Block', address: '3rd Block, Jayanagar, Bengaluru, Karnataka 560011', lat: 12.9344, lng: 77.5847, pincode: '560011', tags: ['jayanagar', 'cosmopolitan club'] },
  { name: 'Jayanagar 5th Block', address: '5th Block, Jayanagar, Bengaluru, Karnataka 560041', lat: 12.9234, lng: 77.5867, pincode: '560041', tags: ['jayanagar', 'raghavendra mutt'] },
  { name: 'Jayanagar 7th Block', address: '7th Block, Jayanagar, Bengaluru, Karnataka 560070', lat: 12.9265, lng: 77.5755, pincode: '560070', tags: ['jayanagar', 'kanakapura road', 'yediyur'] },
  { name: 'Jayanagar 8th Block', address: '8th Block, Jayanagar, Bengaluru, Karnataka 560070', lat: 12.9212, lng: 77.5815, pincode: '560070', tags: ['jayanagar', 'sangam circle'] },
  { name: 'Jayanagar 9th Block', address: '9th Block, Jayanagar, Bengaluru, Karnataka 560069', lat: 12.9185, lng: 77.5921, pincode: '560069', tags: ['jayanagar', 'east end', 'ragigudda temple'] },
  { name: 'Yediyur Lake Jayanagar', address: 'Yediyur, Jayanagar 7th Block, Bengaluru, Karnataka 560070', lat: 12.9295, lng: 77.5768, pincode: '560070', tags: ['yediyur', 'lake', 'jayanagar'] },
  { name: 'Basavanagudi Gandhi Bazaar', address: 'Gandhi Bazaar, Basavanagudi, Bengaluru, Karnataka 560004', lat: 12.9431, lng: 77.5739, pincode: '560004', tags: ['basavanagudi', 'gandhi bazaar', 'bull temple', 'vidyarthi bhavan', 'durgigudi'] },
  { name: 'Bull Temple Basavanagudi', address: 'Bull Temple Road, Basavanagudi, Bengaluru, Karnataka 560004', lat: 12.9421, lng: 77.5682, pincode: '560004', tags: ['bull temple', 'dodda ganapathi', 'basavanagudi', 'bugle rock'] },
  { name: 'Shankarapuram', address: 'Shankarapuram, Basavanagudi, Bengaluru, Karnataka 560004', lat: 12.9501, lng: 77.5712, pincode: '560004', tags: ['shankarapuram', 'sringeri mutt', 'national college'] },
  { name: 'VV Puram Food Street', address: 'Old Market Road, Sajjan Rao Circle, Visvesvarapuram, Bengaluru, Karnataka 560004', lat: 12.9525, lng: 77.5785, pincode: '560004', tags: ['vv puram', 'food street', 'sajjan rao circle', 'visvesvarapuram'] },
  { name: 'Chamrajpet', address: 'Chamrajpet 5th Main, Bengaluru, Karnataka 560018', lat: 12.9582, lng: 77.5615, pincode: '560018', tags: ['chamrajpet', 'tipu sultan palace', 'al-ameen'] },
  { name: 'Hanumanthanagar', address: 'Hanumanthanagar, Bengaluru, Karnataka 560019', lat: 12.9412, lng: 77.5589, pincode: '560019', tags: ['hanumanthanagar', 'kumaraswamy temple hill', 'karanji lake'] },
  { name: 'Srinagar / Bank Colony', address: 'Srinagar, Banashankari, Bengaluru, Karnataka 560050', lat: 12.9445, lng: 77.5498, pincode: '560050', tags: ['srinagar', 'bank colony', 'pes college'] },
  { name: 'Girinagar', address: 'Girinagar, Bengaluru, Karnataka 560085', lat: 12.9385, lng: 77.5458, pincode: '560085', tags: ['girinagar', 'seetha circle', 'avalhalli'] },

  // --- JP Nagar & Banashankari ---
  { name: 'JP Nagar 1st Phase', address: '1st Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.9142, lng: 77.5888, pincode: '560078', tags: ['jp nagar', '1st phase', 'sarakki'] },
  { name: 'JP Nagar 2nd Phase', address: '2nd Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.9105, lng: 77.5855, pincode: '560078', tags: ['jp nagar', '2nd phase'] },
  { name: 'JP Nagar 3rd Phase', address: '3rd Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.9068, lng: 77.5925, pincode: '560078', tags: ['jp nagar', '3rd phase', 'sheshadri hospital'] },
  { name: 'JP Nagar 4th Phase', address: '4th Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.8995, lng: 77.5976, pincode: '560078', tags: ['jp nagar', '4th phase', 'dollars colony', 'bannerghatta link'] },
  { name: 'JP Nagar 5th Phase', address: '5th Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.9022, lng: 77.5861, pincode: '560078', tags: ['jp nagar', '5th phase'] },
  { name: 'JP Nagar 6th Phase', address: '6th Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.8988, lng: 77.5779, pincode: '560078', tags: ['jp nagar', '6th phase', 'sarakki lake', 'jaraganahalli'] },
  { name: 'JP Nagar 7th Phase', address: '7th Phase, JP Nagar, Bengaluru, Karnataka 560078', lat: 12.8874, lng: 77.5765, pincode: '560078', tags: ['jp nagar', '7th phase', 'brigade millennium', 'elita promenade'] },
  { name: 'JP Nagar 8th Phase', address: '8th Phase, JP Nagar, Bengaluru, Karnataka 560083', lat: 12.8752, lng: 77.5812, pincode: '560083', tags: ['jp nagar', '8th phase', 'kothnur', 'jambusavari dinne'] },
  { name: 'JP Nagar 9th Phase', address: '9th Phase, JP Nagar, Bengaluru, Karnataka 560062', lat: 12.8689, lng: 77.5684, pincode: '560062', tags: ['jp nagar', '9th phase', 'anajanapura'] },
  { name: 'Banashankari 1st Stage', address: '1st Stage, Banashankari, Bengaluru, Karnataka 560050', lat: 12.9372, lng: 77.5645, pincode: '560050', tags: ['banashankari', 'bsk 1st stage', 'ashok nagar'] },
  { name: 'Banashankari 2nd Stage', address: '2nd Stage, Banashankari, Bengaluru, Karnataka 560070', lat: 12.9254, lng: 77.5678, pincode: '560070', tags: ['banashankari', 'bsk 2nd stage', 'bda complex', 'monotype'] },
  { name: 'Banashankari 3rd Stage', address: '3rd Stage, Banashankari, Bengaluru, Karnataka 560085', lat: 12.9298, lng: 77.5489, pincode: '560085', tags: ['banashankari', 'bsk 3rd stage', 'katriguppe', 'kamakya'] },
  { name: 'Banashankari 6th Stage', address: '6th Stage, Banashankari, Bengaluru, Karnataka 560062', lat: 12.8712, lng: 77.5312, pincode: '560062', tags: ['banashankari', 'bsk 6th stage', 'sompura', 'nice road'] },
  { name: 'Katriguppe', address: 'Katriguppe Junction, Banashankari 3rd Stage, Bengaluru, Karnataka 560085', lat: 12.9288, lng: 77.5521, pincode: '560085', tags: ['katriguppe', 'kamakya theatre', 'banashankari'] },
  { name: 'Padmanabhanagar', address: 'Padmanabhanagar, Bengaluru, Karnataka 560070', lat: 12.9185, lng: 77.5582, pincode: '560070', tags: ['padmanabhanagar', 'devegowda road', 'carmel school'] },
  { name: 'Kumaraswamy Layout', address: 'Kumaraswamy Layout, Bengaluru, Karnataka 560078', lat: 12.9056, lng: 77.5612, pincode: '560078', tags: ['kumaraswamy layout', 'ks layout', 'dayananda sagar university', 'dsu'] },
  { name: 'ISRO Layout', address: 'ISRO Layout, Bengaluru, Karnataka 560078', lat: 12.8998, lng: 77.5645, pincode: '560078', tags: ['isro layout', 'bikashipura', 'kanakapura road link'] },
  { name: 'Uttarahalli', address: 'Uttarahalli Main Road, Bengaluru, Karnataka 560061', lat: 12.9045, lng: 77.5456, pincode: '560061', tags: ['uttarahalli', 'subramanyapura', 'chikkalasandra'] },
  { name: 'Chikkalasandra', address: 'Chikkalasandra, Bengaluru, Karnataka 560061', lat: 12.9125, lng: 77.5412, pincode: '560061', tags: ['chikkalasandra', 'gowdanapalya'] },
  { name: 'Subramanyapura', address: 'Subramanyapura, Bengaluru, Karnataka 560061', lat: 12.8912, lng: 77.5435, pincode: '560061', tags: ['subramanyapura', 'uttarahalli lake', 'turahalli forest'] },
  { name: 'Konanakunte Cross', address: 'Konanakunte Cross, Kanakapura Road, Bengaluru, Karnataka 560062', lat: 12.8885, lng: 77.5698, pincode: '560062', tags: ['konanakunte', 'kanakapura road', 'forum south bengaluru', 'metro'] },
  { name: 'Thalaghattapura', address: 'Thalaghattapura, Kanakapura Road, Bengaluru, Karnataka 560062', lat: 12.8685, lng: 77.5489, pincode: '560062', tags: ['thalaghattapura', 'kanakapura road', 'art of living', 'silk institute'] },
  { name: 'Kaggalipura', address: 'Kaggalipura, Kanakapura Main Road, Bengaluru, Karnataka 560082', lat: 12.8125, lng: 77.5145, pincode: '560082', tags: ['kaggalipura', 'kanakapura road', 'ravishankar ashram'] },
  { name: 'Yelachenahalli', address: 'Yelachenahalli, Kanakapura Road, Bengaluru, Karnataka 560078', lat: 12.8965, lng: 77.5721, pincode: '560078', tags: ['yelachenahalli', 'metro station', 'sarakki'] },

  // --- Koramangala, BTM, HSR & Bannerghatta Road ---
  { name: 'Koramangala 1st Block', address: '1st Block, Koramangala, Bengaluru, Karnataka 560034', lat: 12.9279, lng: 77.6271, pincode: '560034', tags: ['koramangala', '1st block', 'wipro park'] },
  { name: 'Koramangala 3rd Block', address: '3rd Block, Koramangala, Bengaluru, Karnataka 560034', lat: 12.9304, lng: 77.6225, pincode: '560034', tags: ['koramangala', '3rd block', 'post office'] },
  { name: 'Koramangala 4th Block', address: '4th Block, Koramangala, Bengaluru, Karnataka 560034', lat: 12.9328, lng: 77.6298, pincode: '560034', tags: ['koramangala', '4th block', 'sony world', 'st beda'] },
  { name: 'Koramangala 5th Block', address: '5th Block, Koramangala, Bengaluru, Karnataka 560095', lat: 12.9352, lng: 77.6186, pincode: '560095', tags: ['koramangala', '5th block', 'jyoti nivas college', 'restaurants'] },
  { name: 'Koramangala 6th Block', address: '6th Block, Koramangala, Bengaluru, Karnataka 560095', lat: 12.9348, lng: 77.6235, pincode: '560095', tags: ['koramangala', '6th block', 'indoor stadium'] },
  { name: 'Koramangala 7th Block', address: '7th Block, Koramangala, Bengaluru, Karnataka 560095', lat: 12.9365, lng: 77.6145, pincode: '560095', tags: ['koramangala', '7th block', 'forum mall'] },
  { name: 'Koramangala 8th Block', address: '8th Block, Koramangala, Bengaluru, Karnataka 560095', lat: 12.9388, lng: 77.6112, pincode: '560095', tags: ['koramangala', '8th block', 'passport seva kendra', 'adugodi border'] },
  { name: 'BTM Layout 1st Stage', address: '1st Stage, BTM Layout, Bengaluru, Karnataka 560068', lat: 12.915, lng: 77.61, pincode: '560068', tags: ['btm layout', '1st stage', 'madiwala lake', 'gangothri circle'] },
  { name: 'BTM Layout 2nd Stage', address: '2nd Stage, BTM Layout, Bengaluru, Karnataka 560076', lat: 12.9166, lng: 77.6101, pincode: '560076', tags: ['btm layout', '2nd stage', 'uco bank', 'ring road'] },
  { name: 'Madiwala', address: 'Madiwala Market, Hosur Road, Bengaluru, Karnataka 560068', lat: 12.9224, lng: 77.6198, pincode: '560068', tags: ['madiwala', 'market', 'st johns hospital', 'police station'] },
  { name: 'Tavarekere BTM', address: 'Tavarekere Main Road, BTM 1st Stage, Bengaluru, Karnataka 560029', lat: 12.9245, lng: 77.6125, pincode: '560029', tags: ['tavarekere', 'forum mall', 'brindavan hospital'] },
  { name: 'SG Palya', address: 'SG Palya, DRC Post, Bengaluru, Karnataka 560029', lat: 12.9312, lng: 77.6085, pincode: '560029', tags: ['sg palya', 'christ university', 'hosur road'] },
  { name: 'Silk Board Junction', address: 'Central Silk Board Flyover, Hosur Road, Bengaluru, Karnataka 560068', lat: 12.9172, lng: 77.6228, pincode: '560068', tags: ['silk board', 'csb', 'flyover', 'outer ring road junction'] },
  { name: 'HSR Layout Sector 1', address: 'Sector 1, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.9121, lng: 77.6446, pincode: '560102', tags: ['hsr layout', 'sector 1', 'agara lake', 'sarjapur junction'] },
  { name: 'HSR Layout Sector 2', address: 'Sector 2, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.911, lng: 77.638, pincode: '560102', tags: ['hsr layout', 'sector 2', '27th main'] },
  { name: 'HSR Layout Sector 3', address: 'Sector 3, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.9135, lng: 77.6362, pincode: '560102', tags: ['hsr layout', 'sector 3', 'bda complex'] },
  { name: 'HSR Layout Sector 4', address: 'Sector 4, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.9158, lng: 77.6335, pincode: '560102', tags: ['hsr layout', 'sector 4', 'club'] },
  { name: 'HSR Layout Sector 5', address: 'Sector 5, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.9182, lng: 77.6421, pincode: '560102', tags: ['hsr layout', 'sector 5'] },
  { name: 'HSR Layout Sector 6', address: 'Sector 6, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.9215, lng: 77.6358, pincode: '560102', tags: ['hsr layout', 'sector 6', 'silk board link'] },
  { name: 'HSR Layout Sector 7', address: 'Sector 7, HSR Layout, Bengaluru, Karnataka 560102', lat: 12.9084, lng: 77.6394, pincode: '560102', tags: ['hsr layout', 'sector 7', 'bommanahalli border'] },
  { name: 'Bommanahalli', address: 'Bommanahalli, Hosur Road, Bengaluru, Karnataka 560068', lat: 12.9038, lng: 77.6247, pincode: '560068', tags: ['bommanahalli', 'hosur road', 'roopena agrahara'] },
  { name: 'Arekere Bannerghatta Road', address: 'Arekere, Bannerghatta Road, Bengaluru, Karnataka 560076', lat: 12.8872, lng: 77.5979, pincode: '560076', tags: ['arekere', 'bannerghatta road', 'apollo hospital', 'fortis hospital'] },
  { name: 'Hulimavu', address: 'Hulimavu, Bannerghatta Road, Bengaluru, Karnataka 560076', lat: 12.8794, lng: 77.5991, pincode: '560076', tags: ['hulimavu', 'bannerghatta road', 'meenakshi mall', 'hulimavu lake'] },
  { name: 'Gottigere', address: 'Gottigere, Bannerghatta Road, Bengaluru, Karnataka 560083', lat: 12.8625, lng: 77.5898, pincode: '560083', tags: ['gottigere', 'bannerghatta road', 'nice road junction'] },
  { name: 'Bannerghatta National Park', address: 'Bannerghatta, Bengaluru, Karnataka 560083', lat: 12.8009, lng: 77.5777, pincode: '560083', tags: ['bannerghatta', 'zoo', 'safari'] },
  { name: 'Begur', address: 'Begur Road, Bengaluru, Karnataka 560068', lat: 12.8785, lng: 77.6289, pincode: '560068', tags: ['begur', 'nageshwara temple', 'begur fort'] },
  { name: 'Kudlu / Kudlu Gate', address: 'Kudlu Gate, Hosur Road, Bengaluru, Karnataka 560068', lat: 12.8899, lng: 77.6456, pincode: '560068', tags: ['kudlu', 'kudlu gate', 'hosur road'] },
  { name: 'Singasandra', address: 'Singasandra, Hosur Road, Bengaluru, Karnataka 560068', lat: 12.8732, lng: 77.6521, pincode: '560068', tags: ['singasandra', 'electronic city road'] },
  { name: 'Parappana Agrahara', address: 'Parappana Agrahara, Bengaluru, Karnataka 560100', lat: 12.8715, lng: 77.6598, pincode: '560100', tags: ['parappana agrahara', 'central jail road'] },
  { name: 'Hosa Road', address: 'Hosa Road Junction, Hosur Road, Bengaluru, Karnataka 560100', lat: 12.8654, lng: 77.6625, pincode: '560100', tags: ['hosa road', 'electronic city border'] },

  // --- Electronic City & South Suburbs ---
  { name: 'Electronic City Phase 1', address: 'Phase 1, Electronic City, Bengaluru, Karnataka 560100', lat: 12.8399, lng: 77.677, pincode: '560100', tags: ['electronic city', 'ecity 1', 'infosys', 'wipro', 'velankani', 'toll gate'] },
  { name: 'Electronic City Phase 2', address: 'Phase 2, Electronic City, Bengaluru, Karnataka 560100', lat: 12.8452, lng: 77.6602, pincode: '560100', tags: ['electronic city', 'ecity 2', 'tech park', 'tcs', 'tech mahindra'] },
  { name: 'Bommasandra Industrial Area', address: 'Bommasandra, Hosur Road, Bengaluru, Karnataka 560099', lat: 12.8164, lng: 77.6912, pincode: '560099', tags: ['bommasandra', 'narayana health', 'narayana hrudayalaya'] },
  { name: 'Hebbagodi', address: 'Hebbagodi, Hosur Road, Electronic City, Bengaluru, Karnataka 560099', lat: 12.8278, lng: 77.6845, pincode: '560099', tags: ['hebbagodi', 'electronic city', 'biocon'] },
  { name: 'Chandapura', address: 'Chandapura Circle, Hosur Road, Bengaluru, Karnataka 560099', lat: 12.7932, lng: 77.7025, pincode: '560099', tags: ['chandapura', 'anekal link'] },
  { name: 'Jigani Industrial Area', address: 'Jigani, Anekal Taluk, Bengaluru, Karnataka 560105', lat: 12.7845, lng: 77.6398, pincode: '560105', tags: ['jigani', 'industrial area', 'hcl', 'otc'] },
  { name: 'Attibele', address: 'Attibele Border, Hosur Road, Bengaluru, Karnataka 562107', lat: 12.7785, lng: 77.7712, pincode: '562107', tags: ['attibele', 'border toll', 'tamil nadu'] },
  { name: 'Anekal Town', address: 'Anekal, Bengaluru Urban, Karnataka 562106', lat: 12.7115, lng: 77.6985, pincode: '562106', tags: ['anekal', 'railway station'] },

  // --- East Bengaluru: Indiranagar, Domlur, Old Airport, Marathahalli, Whitefield ---
  { name: 'Indiranagar 100ft Road', address: '100ft Road, Indiranagar, Bengaluru, Karnataka 560038', lat: 12.9784, lng: 77.6408, pincode: '560038', tags: ['indiranagar', '100ft road', 'domlur flyover'] },
  { name: 'Indiranagar 12th Main', address: '12th Main Road, Indiranagar, Bengaluru, Karnataka 560038', lat: 12.9719, lng: 77.6412, pincode: '560038', tags: ['indiranagar', '12th main', 'restaurants', 'shopping'] },
  { name: 'Indiranagar CMH Road', address: 'CMH Road, Indiranagar, Bengaluru, Karnataka 560038', lat: 12.9792, lng: 77.6435, pincode: '560038', tags: ['indiranagar', 'cmh road', 'metro station'] },
  { name: 'Domlur Layout', address: 'Domlur Layout, Bengaluru, Karnataka 560071', lat: 12.9609, lng: 77.6387, pincode: '560071', tags: ['domlur', 'egl', 'embassy golf links', 'shanti nagar link'] },
  { name: 'Ulsoor / Halasuru', address: 'Halasuru / Ulsoor, Bengaluru, Karnataka 560008', lat: 12.9815, lng: 77.6256, pincode: '560008', tags: ['ulsoor', 'halasuru', 'ulsoor lake', 'someshwara temple', 'metro'] },
  { name: 'New Thippasandra', address: 'HAL 3rd Stage, New Thippasandra, Bengaluru, Karnataka 560075', lat: 12.9721, lng: 77.6589, pincode: '560075', tags: ['thippasandra', '80ft road', 'geethanjali layout'] },
  { name: 'CV Raman Nagar', address: 'CV Raman Nagar, Bengaluru, Karnataka 560093', lat: 12.9854, lng: 77.6638, pincode: '560093', tags: ['cv raman nagar', 'bagmane tech park', 'drdo'] },
  { name: 'Kaggadasapura', address: 'Kaggadasapura Main Road, Bengaluru, Karnataka 560093', lat: 12.9798, lng: 77.6785, pincode: '560093', tags: ['kaggadasapura', 'cv raman nagar', 'drdo township'] },
  { name: 'GM Palya', address: 'GM Palya, CV Raman Nagar, Bengaluru, Karnataka 560075', lat: 12.9756, lng: 77.6672, pincode: '560075', tags: ['gm palya', 'benniganahalli'] },
  { name: 'HAL Old Airport Road', address: 'HAL Old Airport Road, Vimanapura, Bengaluru, Karnataka 560017', lat: 12.9589, lng: 77.6625, pincode: '560017', tags: ['hal', 'old airport road', 'vimanapura', 'aerospace museum'] },
  { name: 'Murugeshpalya', address: 'Murugeshpalya, Old Airport Road, Bengaluru, Karnataka 560017', lat: 12.9556, lng: 77.6545, pincode: '560017', tags: ['murugeshpalya', 'wind tunnel road', 'kemp fort shiva temple'] },
  { name: 'Marathahalli Bridge', address: 'Outer Ring Road, Marathahalli, Bengaluru, Karnataka 560037', lat: 12.9591, lng: 77.6974, pincode: '560037', tags: ['marathahalli', 'multiplex', 'kalamandir', 'bridge'] },
  { name: 'Marathahalli Outer Ring Road', address: 'ORR Marathahalli, Bengaluru, Karnataka 560037', lat: 12.9525, lng: 77.6998, pincode: '560037', tags: ['marathahalli', 'prestige tech park', 'cessna business park'] },
  { name: 'Kadubeesanahalli', address: 'Kadubeesanahalli, Outer Ring Road, Bengaluru, Karnataka 560103', lat: 12.9395, lng: 77.6968, pincode: '560103', tags: ['kadubeesanahalli', 'alofi', 'cessna', 'panathur'] },
  { name: 'Panathur', address: 'Panathur Main Road, Marathahalli East, Bengaluru, Karnataka 560087', lat: 12.9376, lng: 77.7011, pincode: '560087', tags: ['panathur', 'balagere', 'railway underpass'] },
  { name: 'Bellandur EcoSpace', address: 'Outer Ring Road, Bellandur, Bengaluru, Karnataka 560103', lat: 12.926, lng: 77.6762, pincode: '560103', tags: ['bellandur', 'ecospace', 'rmz ecoworld', 'central mall'] },
  { name: 'Bellandur Central', address: 'Bellandur Gate, Sarjapur Road, Bengaluru, Karnataka 560103', lat: 12.9304, lng: 77.6784, pincode: '560103', tags: ['bellandur', 'outer ring road'] },
  { name: 'Haralur Road', address: 'Haralur Road, Off Sarjapur Road, Bengaluru, Karnataka 560102', lat: 12.9085, lng: 77.6645, pincode: '560102', tags: ['haralur', 'sarjapur road', 'harlur'] },
  { name: 'Kasavanahalli', address: 'Kasavanahalli Main Road, Bengaluru, Karnataka 560035', lat: 12.8998, lng: 77.6785, pincode: '560035', tags: ['kasavanahalli', 'sarjapur road', 'amrita university'] },
  { name: 'Sarjapur Road / Doddakannelli', address: 'Sarjapur Main Road, Doddakannelli, Bengaluru, Karnataka 560035', lat: 12.9103, lng: 77.6836, pincode: '560035', tags: ['sarjapur road', 'wipro corporate', 'doddakannelli'] },
  { name: 'Carmelaram', address: 'Carmelaram, Sarjapur Road, Bengaluru, Karnataka 560035', lat: 12.8985, lng: 77.7056, pincode: '560035', tags: ['carmelaram', 'railway station', 'decathlon'] },
  { name: 'Sarjapur Town', address: 'Sarjapur Town, Bengaluru Rural, Karnataka 562125', lat: 12.8612, lng: 77.7856, pincode: '562125', tags: ['sarjapur', 'circle'] },
  { name: 'Whitefield Main Road', address: 'Whitefield, Bengaluru, Karnataka 560066', lat: 12.9698, lng: 77.75, pincode: '560066', tags: ['whitefield', 'forum value mall', 'itpl'] },
  { name: 'ITPL Whitefield', address: 'International Tech Park, Whitefield, Bengaluru, Karnataka 560066', lat: 12.9856, lng: 77.7312, pincode: '560066', tags: ['itpl', 'whitefield', 'tech park', 'metro station'] },
  { name: 'Kadugodi', address: 'Kadugodi, Whitefield, Bengaluru, Karnataka 560067', lat: 12.9985, lng: 77.7612, pincode: '560067', tags: ['kadugodi', 'whitefield railway station', 'tree park metro'] },
  { name: 'Hoodi', address: 'Hoodi Junction, Whitefield, Bengaluru, Karnataka 560048', lat: 12.9921, lng: 77.7156, pincode: '560048', tags: ['hoodi', 'hoodi circle', 'mahavir'] },
  { name: 'Brookefield', address: 'Brookefield, Kundalahalli, Bengaluru, Karnataka 560037', lat: 12.9654, lng: 77.7189, pincode: '560037', tags: ['brookefield', 'aecs layout', 'itpl road'] },
  { name: 'Kundalahalli Gate', address: 'Kundalahalli Gate, ITPL Main Road, Bengaluru, Karnataka 560037', lat: 12.9612, lng: 77.7125, pincode: '560037', tags: ['kundalahalli', 'brookefield', 'apollo cradle'] },
  { name: 'AECS Layout Kundalahalli', address: 'AECS Layout, Kundalahalli, Bengaluru, Karnataka 560037', lat: 12.9689, lng: 77.7215, pincode: '560037', tags: ['aecs layout', 'cmrit'] },
  { name: 'Munnekollal', address: 'Munnekollal, Marathahalli, Bengaluru, Karnataka 560037', lat: 12.9512, lng: 77.7125, pincode: '560037', tags: ['munnekollal', 'marathahalli', 'spice garden'] },
  { name: 'Varthur', address: 'Varthur Main Road, Bengaluru, Karnataka 560087', lat: 12.9398, lng: 77.7456, pincode: '560087', tags: ['varthur', 'varthur lake', 'gunjur'] },
  { name: 'Gunjur', address: 'Gunjur, Varthur Road, Bengaluru, Karnataka 560087', lat: 12.9215, lng: 77.7412, pincode: '560087', tags: ['gunjur', 'varthur'] },
  { name: 'Mahadevapura', address: 'Mahadevapura, Outer Ring Road, Bengaluru, Karnataka 560048', lat: 12.9912, lng: 77.6945, pincode: '560048', tags: ['mahadevapura', 'phoenix marketcity', 'bagmane constellation tech park'] },
  { name: 'KR Puram / Krishnarajapuram', address: 'KR Puram Hanging Bridge, Bengaluru, Karnataka 560036', lat: 13.0012, lng: 77.6985, pincode: '560036', tags: ['kr puram', 'krishnarajapuram', 'hanging bridge', 'tin factory', 'railway station'] },
  { name: 'Tin Factory / Benniganahalli', address: 'Tin Factory, Old Madras Road, Bengaluru, Karnataka 560016', lat: 12.9985, lng: 77.6698, pincode: '560016', tags: ['tin factory', 'benniganahalli', 'kr puram metro'] },
  { name: 'Ramamurthy Nagar', address: 'Ramamurthy Nagar Main Road, Bengaluru, Karnataka 560016', lat: 13.0185, lng: 77.6789, pincode: '560016', tags: ['ramamurthy nagar', 'iti colony'] },
  { name: 'Kasturi Nagar', address: 'Kasturi Nagar, Outer Ring Road, Bengaluru, Karnataka 560043', lat: 13.0089, lng: 77.6598, pincode: '560043', tags: ['kasturi nagar', 'channasandra', 'benniganahalli'] },
  { name: 'TC Palya', address: 'TC Palya Main Road, KR Puram, Bengaluru, Karnataka 560036', lat: 13.0225, lng: 77.7012, pincode: '560036', tags: ['tc palya', 'thambu chetty palya', 'anandapura'] },
  { name: 'Battarahalli', address: 'Battarahalli, Old Madras Road, Bengaluru, Karnataka 560049', lat: 13.0145, lng: 77.7212, pincode: '560049', tags: ['battarahalli', 'medahalli', 'sea college'] },
  { name: 'Budigere Cross', address: 'Budigere Cross, Old Madras Road, Bengaluru, Karnataka 560049', lat: 13.0385, lng: 77.7485, pincode: '560049', tags: ['budigere cross', 'prestige tranquility', 'airport road link'] },
  { name: 'Hoskote', address: 'Hoskote Town, Bengaluru Rural, Karnataka 562114', lat: 13.0712, lng: 77.7985, pincode: '562114', tags: ['hoskote', 'biryani town', 'industrial area'] },

  // --- North Bengaluru: Hebbal, Yelahanka, Manyata, Kalyan Nagar, Hennur ---
  { name: 'Hebbal Flyover', address: 'Hebbal Flyover Junction, Bengaluru, Karnataka 560024', lat: 13.0358, lng: 77.597, pincode: '560024', tags: ['hebbal', 'flyover', 'hebbal lake', 'esteempall'] },
  { name: 'Hebbal Kempapura', address: 'Kempapura, Hebbal, Bengaluru, Karnataka 560024', lat: 13.0456, lng: 77.6012, pincode: '560024', tags: ['hebbal kempapura', 'presidency college', 'coffee board layout'] },
  { name: 'Sahakar Nagar', address: 'Sahakar Nagar, Bengaluru, Karnataka 560092', lat: 13.0612, lng: 77.5912, pincode: '560092', tags: ['sahakar nagar', 'kodigehalli', '60ft road'] },
  { name: 'Kodigehalli', address: 'Kodigehalli Main Road, Bengaluru, Karnataka 560092', lat: 13.0525, lng: 77.5845, pincode: '560092', tags: ['kodigehalli', 'railway station', 'tata nagar'] },
  { name: 'Vidyaranyapura', address: 'Vidyaranyapura Main Road, Bengaluru, Karnataka 560097', lat: 13.0789, lng: 77.5585, pincode: '560097', tags: ['vidyaranyapura', 'bel layout', 'durga parameshwari temple'] },
  { name: 'Yelahanka Old Town', address: 'Old Town, Yelahanka, Bengaluru, Karnataka 560064', lat: 13.1012, lng: 77.5985, pincode: '560064', tags: ['yelahanka', 'yelahanka lake', 'nes circle'] },
  { name: 'Yelahanka New Town', address: 'New Town, Yelahanka, Bengaluru, Karnataka 560064', lat: 13.0998, lng: 77.5963, pincode: '560064', tags: ['yelahanka new town', 'rail wheel factory', 'seshadripuram college'] },
  { name: 'Jakkur', address: 'Jakkur Aerodrome, Bellary Road, Bengaluru, Karnataka 560064', lat: 13.0785, lng: 77.6089, pincode: '560064', tags: ['jakkur', 'aerodrome', 'flying school', 'jakkur lake'] },
  { name: 'Thanisandra Main Road', address: 'Thanisandra Main Road, Bengaluru, Karnataka 560077', lat: 13.0545, lng: 77.6321, pincode: '560077', tags: ['thanisandra', 'manyata back gate', 'bhartiya city'] },
  { name: 'Bhartiya City Thanisandra', address: 'Bhartiya City, Thanisandra Main Road, Bengaluru, Karnataka 560064', lat: 13.0712, lng: 77.6412, pincode: '560064', tags: ['bhartiya city', 'nikoo homes', 'chaman bhartiya'] },
  { name: 'Nagawara Junction', address: 'Nagawara Junction, Outer Ring Road, Bengaluru, Karnataka 560045', lat: 13.0385, lng: 77.6198, pincode: '560045', tags: ['nagawara', 'lumbini gardens', 'manyata front gate'] },
  { name: 'Manyata Embassy Business Park', address: 'Outer Ring Road, Nagawara, Bengaluru, Karnataka 560045', lat: 13.0489, lng: 77.6212, pincode: '560045', tags: ['manyata tech park', 'nagawara', 'cognizant', 'ibm', 'l&t'] },
  { name: 'HBR Layout', address: 'HBR Layout, Bengaluru, Karnataka 560043', lat: 13.0295, lng: 77.6312, pincode: '560043', tags: ['hbr layout', 'outer ring road', 'hennur junction'] },
  { name: 'HRBR Layout', address: 'HRBR Layout, Kalyan Nagar, Bengaluru, Karnataka 560043', lat: 13.0189, lng: 77.6445, pincode: '560043', tags: ['hrbr layout', 'kalyan nagar', 'kammanahalli'] },
  { name: 'Kalyan Nagar', address: 'Kalyan Nagar, Bengaluru, Karnataka 560043', lat: 13.0232, lng: 77.6432, pincode: '560043', tags: ['kalyan nagar', 'kammanahalli', 'cmr road', 'jal vayu vihar'] },
  { name: 'Kammanahalli', address: 'Kammanahalli Main Road, Bengaluru, Karnataka 560084', lat: 13.0156, lng: 77.6389, pincode: '560084', tags: ['kammanahalli', 'cosmopolitan street', 'nehrunagar'] },
  { name: 'Hennur Main Road', address: 'Hennur Cross, Outer Ring Road, Bengaluru, Karnataka 560043', lat: 13.0312, lng: 77.6456, pincode: '560043', tags: ['hennur', 'hennur bande', 'bagalur road'] },
  { name: 'Horamavu', address: 'Horamavu Main Road, Bengaluru, Karnataka 560043', lat: 13.0356, lng: 77.6612, pincode: '560043', tags: ['horamavu', 'horamavu agara', 'jayanthi nagar'] },
  { name: 'Banaswadi', address: 'Banaswadi Main Road, Bengaluru, Karnataka 560043', lat: 13.0102, lng: 77.6489, pincode: '560043', tags: ['banaswadi', 'railway station', 'ombr layout'] },
  { name: 'Cooke Town', address: 'Cooke Town, Bengaluru, Karnataka 560005', lat: 13.0012, lng: 77.6234, pincode: '560005', tags: ['cooke town', 'milton street', 'richards park'] },
  { name: 'Frazer Town / Pulikeshi Nagar', address: 'Mosque Road, Frazer Town, Bengaluru, Karnataka 560005', lat: 12.9968, lng: 77.613, pincode: '560005', tags: ['frazer town', 'pulikeshi nagar', 'mosque road', 'coles park'] },
  { name: 'Cox Town', address: 'Cox Town, Bengaluru, Karnataka 560005', lat: 12.9945, lng: 77.6256, pincode: '560005', tags: ['cox town', 'itc factory', 'wheeler road'] },
  { name: 'Richards Town', address: 'Richards Town, Bengaluru, Karnataka 560005', lat: 13.0034, lng: 77.6212, pincode: '560005', tags: ['richards town', 'clarence school'] },
  { name: 'Benson Town', address: 'Benson Town, Bengaluru, Karnataka 560046', lat: 12.9985, lng: 77.5998, pincode: '560046', tags: ['benson town', 'cantonment', 'nandidurga road'] },
  { name: 'Sanjay Nagar', address: 'Sanjay Nagar Main Road, Bengaluru, Karnataka 560094', lat: 13.0389, lng: 77.5756, pincode: '560094', tags: ['sanjay nagar', 'isro headquarters', 'new bel road'] },
  { name: 'New BEL Road', address: 'New BEL Road, RMV 2nd Stage, Bengaluru, Karnataka 560054', lat: 13.0312, lng: 77.5689, pincode: '560054', tags: ['new bel road', 'ms ramaiah', 'cpri'] },
  { name: 'Sadashivnagar', address: 'Sadashivnagar, Bengaluru, Karnataka 560080', lat: 13.0085, lng: 77.5812, pincode: '560080', tags: ['sadashivnagar', 'sankey tank', 'cauvery theatre', 'bashyam circle'] },
  { name: 'RT Nagar (Rabindranath Tagore Nagar)', address: '80ft Road, RT Nagar, Bengaluru, Karnataka 560032', lat: 13.0212, lng: 77.5934, pincode: '560032', tags: ['rt nagar', 'rabindranath tagore nagar', 'dinnur main road'] },
  { name: 'Ganganagar', address: 'Ganganagar, Bellary Road, Bengaluru, Karnataka 560032', lat: 13.0185, lng: 77.5878, pincode: '560032', tags: ['ganganagar', 'cbi road'] },
  { name: 'Vasanth Nagar', address: 'Vasanth Nagar, Millers Road, Bengaluru, Karnataka 560052', lat: 12.9899, lng: 77.5912, pincode: '560052', tags: ['vasanth nagar', 'mount carmel college', 'cantonment station'] },
  { name: 'High Grounds', address: 'High Grounds, Kumara Krupa Road, Bengaluru, Karnataka 560001', lat: 12.9856, lng: 77.5845, pincode: '560001', tags: ['high grounds', 'taj west end', 'golf club'] },
  { name: 'Kempegowda International Airport (BLR)', address: 'KIAL Road, Devanahalli, Bengaluru, Karnataka 560300', lat: 13.1986, lng: 77.7066, pincode: '560300', tags: ['airport', 'kial', 'blr airport', 'devanahalli', 'terminal 1', 'terminal 2'] },
  { name: 'Devanahalli Town', address: 'Devanahalli, Bengaluru Rural, Karnataka 562110', lat: 13.2485, lng: 77.7125, pincode: '562110', tags: ['devanahalli', 'tipu sultan birthplace', 'aerotropolis'] },
  { name: 'Bagalur', address: 'Bagalur, North Bengaluru, Karnataka 562149', lat: 13.1345, lng: 77.6589, pincode: '562149', tags: ['bagalur', 'aerospace sez', 'hardware park'] },

  // --- Central & West Bengaluru: MG Road, Majestic, Malleshwaram, Rajajinagar, Vijayanagar, Kengeri, Peenya ---
  { name: 'MG Road Metro Station', address: 'MG Road, Central Bengaluru, Karnataka 560001', lat: 12.9756, lng: 77.6066, pincode: '560001', tags: ['mg road', 'metro', 'central bangalore', 'trinity circle'] },
  { name: 'Brigade Road', address: 'Brigade Road, Bengaluru, Karnataka 560001', lat: 12.9719, lng: 77.607, pincode: '560001', tags: ['brigade road', 'rex', 'opera house', 'residency road'] },
  { name: 'Church Street', address: 'Church Street, Bengaluru, Karnataka 560001', lat: 12.9749, lng: 77.6053, pincode: '560001', tags: ['church street', 'blossoms', 'museum road'] },
  { name: 'Commercial Street', address: 'Commercial Street, Tasker Town, Bengaluru, Karnataka 560001', lat: 12.9822, lng: 77.6085, pincode: '560001', tags: ['commercial street', 'shivajinagar', 'shopping'] },
  { name: 'Shivajinagar Bus Station', address: 'Shivajinagar, Bengaluru, Karnataka 560051', lat: 12.9854, lng: 77.6012, pincode: '560051', tags: ['shivajinagar', 'russell market', 'st marys basilica'] },
  { name: 'Vidhana Soudha', address: 'Dr Ambedkar Veedhi, Bengaluru, Karnataka 560001', lat: 12.9796, lng: 77.5908, pincode: '560001', tags: ['vidhana soudha', 'high court', 'attara kacheri', 'secretariat'] },
  { name: 'Cubbon Park', address: 'Kasturba Road, Bengaluru, Karnataka 560001', lat: 12.9738, lng: 77.5913, pincode: '560001', tags: ['cubbon park', 'central library', 'visvesvaraya museum'] },
  { name: 'Majestic / Kempegowda Bus Station', address: 'Majestic, Bengaluru, Karnataka 560009', lat: 12.9772, lng: 77.5714, pincode: '560009', tags: ['majestic', 'kbs', 'ksrtc bus stand', 'city railway station'] },
  { name: 'KSR Bengaluru City Railway Station', address: 'Majestic, Bengaluru, Karnataka 560023', lat: 12.9782, lng: 77.5695, pincode: '560023', tags: ['railway station', 'ksr', 'sangolli rayanna'] },
  { name: 'Chickpet', address: 'Chickpet Main Road, Bengaluru, Karnataka 560053', lat: 12.9698, lng: 77.5756, pincode: '560053', tags: ['chickpet', 'saree market', 'balepet'] },
  { name: 'KR Market (City Market)', address: 'KR Market, Kalasipalya, Bengaluru, Karnataka 560002', lat: 12.9642, lng: 77.5768, pincode: '560002', tags: ['kr market', 'city market', 'flower market', 'kalasipalyam'] },
  { name: 'Malleshwaram 8th Cross', address: '8th Cross, Malleshwaram, Bengaluru, Karnataka 560003', lat: 13.0031, lng: 77.5702, pincode: '560003', tags: ['malleshwaram', '8th cross', 'ctr', 'veena stores'] },
  { name: 'Malleshwaram 18th Cross', address: '18th Cross, Malleshwaram, Bengaluru, Karnataka 560055', lat: 13.0112, lng: 77.5685, pincode: '560055', tags: ['malleshwaram', 'margosa road', 'sampige road'] },
  { name: 'Seshadripuram', address: 'Seshadripuram, Bengaluru, Karnataka 560020', lat: 12.9912, lng: 77.5785, pincode: '560020', tags: ['seshadripuram', 'kumara park west', 'swastik circle'] },
  { name: 'Rajajinagar 1st Block', address: '1st Block, Rajajinagar, Bengaluru, Karnataka 560010', lat: 12.9982, lng: 77.553, pincode: '560010', tags: ['rajajinagar', 'iscon temple'] },
  { name: 'Rajajinagar 2nd Block', address: '2nd Block, Rajajinagar, Bengaluru, Karnataka 560010', lat: 12.9934, lng: 77.5567, pincode: '560010', tags: ['rajajinagar', 'dr rajkumar road'] },
  { name: 'Rajajinagar 3rd Block', address: '3rd Block, Rajajinagar, Bengaluru, Karnataka 560010', lat: 12.9892, lng: 77.5545, pincode: '560010', tags: ['rajajinagar', 'esi hospital'] },
  { name: 'Rajajinagar 4th Block', address: '4th Block, Rajajinagar, Bengaluru, Karnataka 560010', lat: 12.9856, lng: 77.5589, pincode: '560010', tags: ['rajajinagar', 'navrang circle'] },
  { name: 'Basaveshwaranagar', address: 'Basaveshwaranagar, Bengaluru, Karnataka 560079', lat: 12.9878, lng: 77.5385, pincode: '560079', tags: ['basaveshwaranagar', 'water tank', 'shankar mutt'] },
  { name: 'Mahalakshmi Layout', address: 'Mahalakshmi Layout, Bengaluru, Karnataka 560086', lat: 13.0089, lng: 77.5456, pincode: '560086', tags: ['mahalakshmi layout', 'iskcon temple', 'anjenaya temple'] },
  { name: 'Nandini Layout', address: 'Nandini Layout, Bengaluru, Karnataka 560096', lat: 13.0185, lng: 77.5365, pincode: '560096', tags: ['nandini layout', 'kanteerava studio'] },
  { name: 'Kamakshipalya', address: 'Kamakshipalya, Magadi Main Road, Bengaluru, Karnataka 560079', lat: 12.9812, lng: 77.5256, pincode: '560079', tags: ['kamakshipalya', 'magadi road'] },
  { name: 'Vijayanagar', address: 'Vijayanagar Club Road, Bengaluru, Karnataka 560040', lat: 12.9716, lng: 77.5362, pincode: '560040', tags: ['vijayanagar', 'metro', 'maruthi mandir'] },
  { name: 'Chandra Layout', address: 'Chandra Layout 80ft Road, Bengaluru, Karnataka 560040', lat: 12.9589, lng: 77.5285, pincode: '560040', tags: ['chandra layout', 'attiguppe'] },
  { name: 'Attiguppe', address: 'Attiguppe, Vijayanagar, Bengaluru, Karnataka 560040', lat: 12.9625, lng: 77.5312, pincode: '560040', tags: ['attiguppe', 'metro station'] },
  { name: 'Nagarbhavi 1st Stage', address: '1st Stage, Nagarbhavi, Bengaluru, Karnataka 560072', lat: 12.9645, lng: 77.5125, pincode: '560072', tags: ['nagarbhavi', 'bda complex'] },
  { name: 'Nagarbhavi 2nd Stage', address: '2nd Stage, Nagarbhavi, Bengaluru, Karnataka 560072', lat: 12.9589, lng: 77.5034, pincode: '560072', tags: ['nagarbhavi', 'national law school', 'nls'] },
  { name: 'Nayandahalli', address: 'Nayandahalli Junction, Mysore Road, Bengaluru, Karnataka 560039', lat: 12.9435, lng: 77.5212, pincode: '560039', tags: ['nayandahalli', 'pes university', 'mysore road flyover'] },
  { name: 'Rajarajeshwari Nagar (RR Nagar)', address: 'RR Nagar Ideal Homes, Bengaluru, Karnataka 560098', lat: 12.9245, lng: 77.5185, pincode: '560098', tags: ['rr nagar', 'rajarajeshwari nagar', 'gopalan arcade', 'temple'] },
  { name: 'Global Village Tech Park RR Nagar', address: 'Mylasandra, RR Nagar, Bengaluru, Karnataka 560059', lat: 12.9125, lng: 77.5085, pincode: '560059', tags: ['global village', 'rr nagar', 'mindtree', 'accenture'] },
  { name: 'Kengeri Satellite Town', address: 'Kengeri Satellite Town, Bengaluru, Karnataka 560060', lat: 12.9145, lng: 77.4845, pincode: '560060', tags: ['kengeri', 'satellite town', 'mysore road', 'metro'] },
  { name: 'Kengeri Bus Terminal / TTMC', address: 'Kengeri TTMC, Mysore Road, Bengaluru, Karnataka 560060', lat: 12.9085, lng: 77.4789, pincode: '560060', tags: ['kengeri', 'ttmc', 'challaghatta'] },
  { name: 'Jnana Bharathi / Bangalore University', address: 'Bangalore University Campus, Mysuru Road, Bengaluru, Karnataka 560056', lat: 12.9412, lng: 77.5025, pincode: '560056', tags: ['jnana bharathi', 'bangalore university', 'bu'] },
  { name: 'Sir M Vishweshwaraiah Layout', address: 'SMV Layout, Ullal, Bengaluru, Karnataka 560091', lat: 12.9612, lng: 77.4895, pincode: '560091', tags: ['smv layout', 'vishweshwaraiah layout', 'ullal'] },
  { name: 'Herohalli', address: 'Herohalli, Magadi Main Road, Bengaluru, Karnataka 560091', lat: 12.9812, lng: 77.4898, pincode: '560091', tags: ['herohalli', 'magadi road'] },
  { name: 'Sunkadakatte', address: 'Sunkadakatte, Magadi Main Road, Bengaluru, Karnataka 560091', lat: 12.9912, lng: 77.5085, pincode: '560091', tags: ['sunkadakatte', 'magadi road', 'janapriya'] },
  { name: 'Peenya Industrial Area', address: '1st Stage, Peenya, Bengaluru, Karnataka 560058', lat: 13.0285, lng: 77.5256, pincode: '560058', tags: ['peenya', 'industrial area', 'peenya 1st stage'] },
  { name: 'Goraguntepalya', address: 'Goraguntepalya Junction, Tumkur Road, Bengaluru, Karnataka 560022', lat: 13.0289, lng: 77.5412, pincode: '560022', tags: ['goraguntepalya', 'taj yeshwantpur', 'metro'] },
  { name: 'Yeshwanthpur Railway Station', address: 'Yeshwanthpur, Bengaluru, Karnataka 560022', lat: 13.0235, lng: 77.5489, pincode: '560022', tags: ['yeshwanthpur', 'railway station', 'apmc market'] },
  { name: 'Mathikere', address: 'Mathikere Main Road, Bengaluru, Karnataka 560054', lat: 13.0315, lng: 77.5589, pincode: '560054', tags: ['mathikere', 'ms ramaiah college', 'jp park'] },
  { name: 'Jalahalli Cross', address: 'Jalahalli Cross, Tumkur Road, Bengaluru, Karnataka 560057', lat: 13.0456, lng: 77.5212, pincode: '560057', tags: ['jalahalli cross', 'peenya', 'air force station'] },
  { name: 'Jalahalli East', address: 'Jalahalli East, Bengaluru, Karnataka 560014', lat: 13.0545, lng: 77.5489, pincode: '560014', tags: ['jalahalli east', 'bel circle', 'hmt'] },
  { name: 'Jalahalli West', address: 'Jalahalli West, Bengaluru, Karnataka 560015', lat: 13.0489, lng: 77.5085, pincode: '560015', tags: ['jalahalli west', 'air force'] },
  { name: 'Dasarahalli', address: 'Dasarahalli, Tumkur Road, Bengaluru, Karnataka 560057', lat: 13.0485, lng: 77.5125, pincode: '560057', tags: ['dasarahalli', 'metro station'] },
  { name: 'Nagasandra / IKEA', address: 'Nagasandra Metro Terminal, Tumkur Road, Bengaluru, Karnataka 560073', lat: 13.0489, lng: 77.4985, pincode: '560073', tags: ['nagasandra', 'ikea nagasandra', 'biec'] },
  { name: 'Chikkabanavara', address: 'Chikkabanavara, Hesaraghatta Road, Bengaluru, Karnataka 560090', lat: 13.0804, lng: 77.5019, pincode: '560090', tags: ['chikkabanavara', 'hesaraghatta', 'railway station'] },
  { name: 'BIEC (Bangalore International Exhibition Centre)', address: '10th Mile, Tumkur Road, Madavara, Bengaluru, Karnataka 562123', lat: 13.0612, lng: 77.4725, pincode: '562123', tags: ['biec', 'exhibition centre', 'madavara'] },
  { name: 'Nelamangala Town', address: 'Nelamangala, Bengaluru Rural, Karnataka 562123', lat: 13.0985, lng: 77.3912, pincode: '562123', tags: ['nelamangala', 'toll gate', 'nh48'] },
  { name: 'Doddaballapur Town', address: 'Doddaballapur, Bengaluru Rural, Karnataka 561203', lat: 13.2925, lng: 77.5412, pincode: '561203', tags: ['doddaballapur', 'industrial area', 'rural'] },

  // --- Major Hospitals in Bengaluru ---
  { name: 'Manipal Hospital Jayanagar', address: '45/1 45th Cross, 9th Block, Jayanagar, Bengaluru, Karnataka 560069', lat: 12.919, lng: 77.5935, pincode: '560069', tags: ['manipal hospital', 'jayanagar', 'hospital'] },
  { name: 'Manipal Hospital Old Airport Road', address: '98 HAL Old Airport Road, Kodihalli, Bengaluru, Karnataka 560017', lat: 12.9585, lng: 77.6489, pincode: '560017', tags: ['manipal hospital', 'old airport road', 'kodihalli'] },
  { name: 'Manipal Hospital Whitefield', address: 'ITPL Main Road, Brookefield, Bengaluru, Karnataka 560066', lat: 12.9712, lng: 77.7289, pincode: '560066', tags: ['manipal hospital', 'whitefield'] },
  { name: 'Apollo Hospital Bannerghatta', address: '154/11 Bannerghatta Main Road, Krishnaraju Layout, Bengaluru, Karnataka 560076', lat: 12.8953, lng: 77.5986, pincode: '560076', tags: ['apollo hospital', 'bannerghatta road', 'arekere'] },
  { name: 'Apollo Hospital Jayanagar', address: '21/2 14th Cross, 3rd Block, Jayanagar, Bengaluru, Karnataka 560011', lat: 12.9312, lng: 77.5845, pincode: '560011', tags: ['apollo hospital', 'jayanagar'] },
  { name: 'Fortis Hospital Bannerghatta Road', address: '154/9 Bannerghatta Main Road, Opposite IIMB, Bengaluru, Karnataka 560076', lat: 12.8925, lng: 77.5982, pincode: '560076', tags: ['fortis hospital', 'bannerghatta road', 'iimb'] },
  { name: 'Fortis Hospital Cunningham Road', address: '14 Cunningham Road, Vasanth Nagar, Bengaluru, Karnataka 560052', lat: 12.9882, lng: 77.5968, pincode: '560052', tags: ['fortis hospital', 'cunningham road'] },
  { name: 'Fortis Hospital Rajajinagar', address: '111 West of Chord Road, Rajajinagar, Bengaluru, Karnataka 560086', lat: 12.9985, lng: 77.5456, pincode: '560086', tags: ['fortis hospital', 'rajajinagar'] },
  { name: 'Aster CMI Hospital Hebbal', address: '43/42 New Airport Road, Sahakar Nagar, Hebbal, Bengaluru, Karnataka 560092', lat: 13.0565, lng: 77.5912, pincode: '560092', tags: ['aster cmi hospital', 'hebbal', 'sahakar nagar'] },
  { name: 'St. John’s Medical College Hospital', address: 'Sarjapur Main Road, John Nagar, Koramangala, Bengaluru, Karnataka 560034', lat: 12.9321, lng: 77.6185, pincode: '560034', tags: ['st johns hospital', 'koramangala', 'madiwala'] },
  { name: 'NIMHANS Hospital', address: 'Hosur Road, Lakkasandra, Bengaluru, Karnataka 560029', lat: 12.9392, lng: 77.5959, pincode: '560029', tags: ['nimhans hospital', 'hosur road', 'wilson garden'] },
  { name: 'Victoria Hospital', address: 'Fort Road, Near City Market, Kalasipalya, Bengaluru, Karnataka 560002', lat: 12.9629, lng: 77.5746, pincode: '560002', tags: ['victoria hospital', 'kr market', 'bmc'] },
  { name: 'KC General Hospital', address: 'Police Station Road, 5th Cross, Malleshwaram, Bengaluru, Karnataka 560003', lat: 13.0012, lng: 77.5712, pincode: '560003', tags: ['kc general hospital', 'malleshwaram'] },
  { name: 'Jayadeva Institute of Cardiovascular Sciences', address: 'Bannerghatta Main Road, 9th Block, Jayanagar, Bengaluru, Karnataka 560069', lat: 12.9189, lng: 77.5985, pincode: '560069', tags: ['jayadeva hospital', 'cardiology', 'jayanagar'] },
  { name: 'Sakra World Hospital', address: 'Devarabeesanahalli, Outer Ring Road, Bengaluru, Karnataka 560103', lat: 12.9285, lng: 77.6912, pincode: '560103', tags: ['sakra world hospital', 'marathahalli', 'bellandur'] },
  { name: 'Narayana Health City (Narayana Hrudayalaya)', address: '258/A Bommasandra Industrial Area, Anekal Taluk, Bengaluru, Karnataka 560099', lat: 12.8125, lng: 77.6925, pincode: '560099', tags: ['narayana hrudayalaya', 'narayana health', 'bommasandra'] },
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const rawQ = searchParams.get('q')?.trim() || '';

    if (!rawQ) {
      return NextResponse.json({ success: true, results: [] });
    }

    // 1. Direct Coordinate Parsing (e.g. "12.9299, 77.585" or "12.9299 77.585")
    const coordMatch = rawQ.match(/^([-+]?\d{1,2}(?:\.\d+)?)[,\s]+([-+]?\d{1,3}(?:\.\d+)?)$/);
    if (coordMatch) {
      const lat = parseFloat(coordMatch[1]);
      const lng = parseFloat(coordMatch[2]);
      if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
        return NextResponse.json({
          success: true,
          query: rawQ,
          results: [
            {
              name: `Coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
              display_name: `Location at Latitude ${lat.toFixed(5)}, Longitude ${lng.toFixed(5)}`,
              lat,
              lng,
              source: 'coordinates',
            },
          ],
        });
      }
    }

    const queryLower = rawQ.toLowerCase().trim();
    const queryTokens = queryLower.split(/[\s,.-]+/).filter((t) => t.length > 0);

    // 2. High-Precision Local Search against Master Bengaluru Database
    const exactMatches: any[] = [];
    const partialMatches: any[] = [];

    // Check for 6-digit Indian PIN code in query (e.g. "560034")
    const pinMatch = queryLower.match(/\b(56\d{4})\b/);
    const queryPin = pinMatch ? pinMatch[1] : null;

    for (const loc of BENGALURU_MASTER_LOCATIONS) {
      const nameL = loc.name.toLowerCase();
      const addrL = loc.address.toLowerCase();
      const tags = loc.tags || [];

      // Check PIN code exact match
      if (queryPin && loc.pincode === queryPin) {
        exactMatches.push({
          name: loc.name,
          display_name: loc.address,
          lat: loc.lat,
          lng: loc.lng,
          source: 'local_pincode',
          score: 110,
        });
        continue;
      }

      // Exact substring match in name or tags
      if (nameL.includes(queryLower) || tags.some((t) => t.toLowerCase() === queryLower)) {
        exactMatches.push({
          name: loc.name,
          display_name: loc.address,
          lat: loc.lat,
          lng: loc.lng,
          source: 'local_exact',
          score: 100,
        });
        continue;
      }

      // Address substring match
      if (addrL.includes(queryLower)) {
        exactMatches.push({
          name: loc.name,
          display_name: loc.address,
          lat: loc.lat,
          lng: loc.lng,
          source: 'local_addr',
          score: 90,
        });
        continue;
      }

      // Reverse lookup: check if known locality name is contained inside user's typed address
      // (e.g., user typed "Flat 302, Green Glen Layout, Bellandur, Bangalore" -> matches "Bellandur")
      const matchedTag = tags.find((t) => t.length >= 4 && queryLower.includes(t.toLowerCase()));
      if (matchedTag) {
        exactMatches.push({
          name: loc.name,
          display_name: loc.address,
          lat: loc.lat,
          lng: loc.lng,
          source: 'local_tag_extract',
          score: 85,
        });
        continue;
      }

      // Token-based matching (multi-word match)
      const matchingTokenCount = queryTokens.filter(
        (token) =>
          token.length >= 2 &&
          (nameL.includes(token) || addrL.includes(token) || tags.some((t) => t.includes(token)))
      ).length;

      if (matchingTokenCount > 0 && queryTokens.length > 0) {
        const tokenRatio = matchingTokenCount / queryTokens.length;
        if (tokenRatio >= 0.4 || matchingTokenCount >= 2) {
          partialMatches.push({
            name: loc.name,
            display_name: loc.address,
            lat: loc.lat,
            lng: loc.lng,
            source: 'local_partial',
            score: Math.round(50 + tokenRatio * 30),
          });
        }
      }
    }

    const localResults = [...exactMatches, ...partialMatches];

    // 3. Online Geocoding via Photon & OpenStreetMap with Bengaluru bias
    let photonMatches: any[] = [];
    try {
      const photonQuery = queryLower.includes('bengaluru') || queryLower.includes('bangalore')
        ? rawQ
        : `${rawQ}, Bengaluru`;

      const [resDirect, resBlr] = await Promise.allSettled([
        fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(rawQ)}&limit=8&lat=12.9716&lon=77.5946`, {
          signal: AbortSignal.timeout(2800),
        }),
        fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(photonQuery)}&limit=8&lat=12.9716&lon=77.5946`, {
          signal: AbortSignal.timeout(2800),
        }),
      ]);

      const parsePhoton = async (resPromise: PromiseSettledResult<Response>) => {
        if (resPromise.status === 'fulfilled' && resPromise.value.ok) {
          const data = await resPromise.value.json();
          if (data && Array.isArray(data.features)) {
            return data.features.map((feat: any) => {
              const p = feat.properties || {};
              const coords = feat.geometry?.coordinates || [0, 0];
              const name = p.name || p.street || p.city || p.district || rawQ;

              const addressParts = [
                p.housenumber ? `${p.housenumber} ${p.street || ''}` : p.street,
                p.district,
                p.city || p.county,
                p.state,
                p.postcode,
                p.country,
              ].filter(Boolean);

              const display_name = addressParts.length > 0 ? `${name}, ${addressParts.join(', ')}` : name;

              // Check if location is in Bengaluru metropolitan area (lat 12.65 to 13.35, lng 77.25 to 77.95)
              const isBlr = coords[1] >= 12.65 && coords[1] <= 13.35 && coords[0] >= 77.25 && coords[0] <= 77.95;

              return {
                name,
                display_name,
                lat: coords[1],
                lng: coords[0],
                source: 'photon',
                score: isBlr ? 95 : 30,
              };
            });
          }
        }
        return [];
      };

      const [pDirect, pBlr] = await Promise.all([parsePhoton(resDirect), parsePhoton(resBlr)]);
      photonMatches = [...pBlr, ...pDirect];
    } catch {
      // Photon fallback
    }

    // 4. OpenStreetMap Nominatim Geocoding Engine
    let osmMatches: any[] = [];
    if (localResults.length < 3 || photonMatches.length < 3) {
      try {
        const osmQuery = queryLower.includes('bengaluru') || queryLower.includes('bangalore') || queryLower.includes('india')
          ? rawQ
          : `${rawQ}, Bengaluru, Karnataka, India`;

        const osmRes = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(osmQuery)}&limit=6&addressdetails=1&viewbox=77.25,13.35,77.95,12.65&bounded=0`,
          {
            headers: {
              'User-Agent': 'CareConnect-Community-Platform/2.0 (assistance@careconnect.org)',
              'Accept-Language': 'en',
            },
            signal: AbortSignal.timeout(3000),
          }
        );

        if (osmRes.ok) {
          const osmData = await osmRes.json();
          if (Array.isArray(osmData)) {
            osmMatches = osmData.map((item: any) => {
              const parts = (item.display_name || '').split(',');
              const cleanName = parts.slice(0, 2).join(',').trim();
              const cleanAddr = parts.slice(0, 5).join(',').trim();
              const latNum = parseFloat(item.lat);
              const lngNum = parseFloat(item.lon);
              const isBlr = latNum >= 12.65 && latNum <= 13.35 && lngNum >= 77.25 && lngNum <= 77.95;

              return {
                name: cleanName,
                display_name: cleanAddr || item.display_name,
                lat: latNum,
                lng: lngNum,
                source: 'osm',
                score: isBlr ? 90 : 25,
              };
            });
          }
        }
      } catch {
        // OSM fallback
      }
    }

    // 5. Merge, Deduplicate and Sort
    const combined = [...localResults, ...photonMatches, ...osmMatches];

    // If still no results, fallback to general Central Bengaluru location so detection NEVER fails
    if (combined.length === 0) {
      combined.push({
        name: rawQ,
        display_name: `${rawQ}, Bengaluru, Karnataka, India`,
        lat: 12.9716,
        lng: 77.5946,
        source: 'bengaluru_center_fallback',
        score: 40,
      });
    }

    // Sort by score descending
    combined.sort((a, b) => (b.score || 0) - (a.score || 0));

    const seen = new Set<string>();
    const uniqueResults = combined.filter((item) => {
      if (!item.lat || !item.lng) return false;
      const key = `${item.lat.toFixed(3)},${item.lng.toFixed(3)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return NextResponse.json({
      success: true,
      query: rawQ,
      count: uniqueResults.length,
      results: uniqueResults.slice(0, 10),
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
