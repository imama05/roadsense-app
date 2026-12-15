const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://uzvelzxbitmsdvnltmym.supabase.co';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_poMIY0elzuelTgboz-zMEg_eojEUgYl';

const headers = {
  'apikey': SUPABASE_KEY,
  'Authorization': 'Bearer ' + SUPABASE_KEY,
  'Content-Type': 'application/json',
  'Prefer': 'return=representation'
};

export const supabaseConfig = {
  supabaseUrl: SUPABASE_URL,
  supabaseAnonKey: SUPABASE_KEY,
};

// 1. Fetch all roads from Supabase
export async function fetchRoads() {
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/roads?select=*&order=road_code.asc', { headers, cache: 'no-store' });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    console.error('Error fetching roads:', e);
    return [];
  }
}

// 2. Fetch all hazard reports with road info
export async function fetchReports() {
  try {
    const res = await fetch(SUPABASE_URL + '/rest/v1/hazard_reports?select=*,roads(name,area,road_code)&order=created_at.desc', { headers, cache: 'no-store' });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    console.error('Error fetching reports:', e);
    return [];
  }
}

// 3. Submit a new Hazard Report (Commuter / Auto-Sense / Weather)
export async function createHazardReport(reportData) {
  const res = await fetch(SUPABASE_URL + '/rest/v1/hazard_reports', {
    method: 'POST',
    headers,
    body: JSON.stringify(reportData)
  });
  return await res.json();
}

// 4. Moderator Action: Verify or Reject Report + Update Road Status + Log Audit Trail
export async function moderateReport(reportId, roadId, newStatus, actionTaken, moderatorName = 'Madiha Haider Imama') {
  await fetch(SUPABASE_URL + '/rest/v1/hazard_reports?id=eq.' + reportId, {
    method: 'PATCH',
    headers,
    body: JSON.stringify({ verification_status: actionTaken })
  });

  if (actionTaken === 'verified' && roadId && newStatus) {
    await fetch(SUPABASE_URL + '/rest/v1/roads?id=eq.' + roadId, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        current_status: newStatus,
        confidence_score: 95,
        data_source: 'Moderator Verified (' + moderatorName + ')',
        last_updated: new Date().toISOString()
      })
    });
  }

  await fetch(SUPABASE_URL + '/rest/v1/moderation_logs', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      report_id: reportId,
      moderator_name: moderatorName,
      action_taken: actionTaken,
      remarks: 'Action via RoadSense RBAC Moderator Console'
    })
  });
}

// 5. Simulate Heavy Rain / Weather Flood Trigger on Flood-Prone Roads
export async function triggerWeatherFloodAlert(isHeavyRain) {
  const newStatus = isHeavyRain ? 'waterlogged' : 'clear';
  const source = isHeavyRain ? 'Open-Meteo Weather Radar (Heavy Rain >40mm/h)' : 'Weather Radar (Normal)';
  const score = isHeavyRain ? 94 : 85;

  await fetch(SUPABASE_URL + '/rest/v1/roads?is_flood_prone=eq.true', {
    method: 'PATCH',
    headers,
    body: JSON.stringify({
      current_status: newStatus,
      confidence_score: score,
      data_source: source,
      last_updated: new Date().toISOString()
    })
  });
}

// 6. Live Dhaka Weather from Open-Meteo API (No API Key Needed)
export async function fetchDhakaWeather() {
  try {
    const res = await fetch('https://api.open-meteo.com/v1/forecast?latitude=23.8103&longitude=90.4125&current=temperature_2m,precipitation,rain,wind_speed_10m&timezone=auto');
    const data = await res.json();
    return data.current || { temperature_2m: 28, rain: 0, wind_speed_10m: 12 };
  } catch (e) {
    return { temperature_2m: 28, rain: 0, wind_speed_10m: 12 };
  }
}

// 7. Upload Single Photo or Video to Supabase Storage
export async function uploadRoadPhoto(file) {
  if (!file) return null;
  const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const filePath = `reports/${Date.now()}-${cleanName}`;

  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/road-photos/${filePath}`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_KEY,
      'Authorization': 'Bearer ' + SUPABASE_KEY,
      'Content-Type': file.type || 'application/octet-stream',
    },
    body: file,
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error('Media upload failed: ' + errText);
  }

  return `${SUPABASE_URL}/storage/v1/object/public/road-photos/${filePath}`;
}

// 8. Upload Multiple Photos & Videos to Supabase Storage
export async function uploadRoadMediaFiles(files = []) {
  const validFiles = Array.from(files || []).filter(Boolean);
  if (validFiles.length === 0) return [];

  const urls = [];
  for (let i = 0; i < validFiles.length; i++) {
    const url = await uploadRoadPhoto(validFiles[i]);
    if (url) urls.push(url);
  }
  return urls;
}
