from flask import Flask, request, jsonify
import requests
from urllib.parse import urlencode

app = Flask(__name__)

# CORS Middleware
@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
    return response

# Konfigurasi API
APPLOCKED_API_KEY = '37823|A5CKOgVK07GeEJWxvXJmWrXqLwDo2WM17rDP2Ckgb531f8d4'  # Ganti dengan API key Anda
APPLOCKED_ENDPOINT = 'https://applocked.org/api/v2'

# Konfigurasi Affiliate IDs (opsional, untuk validasi jika aff_id diberikan)
AFF_IDS = {
    'abx2sw': 'abx2sw',
    'pcng2s2': 'pcng2s2'
}

def get_client_ip():
    """Ambil IP client yang real, bukan localhost"""
    # Cek X-Forwarded-For header (jika ada proxy/load balancer)
    if request.headers.get('X-Forwarded-For'):
        return request.headers.get('X-Forwarded-For').split(',')[0].strip()
    
    # Cek X-Real-IP header (jika ada reverse proxy seperti nginx)
    if request.headers.get('X-Real-IP'):
        return request.headers.get('X-Real-IP')
    
    # Gunakan remote_addr
    ip = request.remote_addr
    
    # Jika localhost saat development, ambil IP publik dari service eksternal
    if ip == '127.0.0.1' or ip == '::1' or ip.startswith('192.168.') or ip.startswith('10.'):
        try:
            # Gunakan ipify API untuk mendapatkan IP publik
            response = requests.get('https://api.ipify.org?format=json', timeout=5)
            if response.status_code == 200:
                return response.json().get('ip', ip)
        except:
            pass
    
    return ip


@app.route('/api/offers', methods=['GET'])
def get_offers():
    """
    Endpoint untuk mengambil offers dari Applocked
    
    Query Parameters:
    - aff_id: Affiliate ID (abx2sw atau pcng2s2) - OPTIONAL
    - user_agent: User agent pengunjung (optional, akan menggunakan user agent request jika tidak ada)
    - ctype: Tipe offer (optional)
        1 = CPI
        2 = CPA
        4 = PIN
        8 = VID
        Contoh: 12 = PIN + VID
    - max: Maksimum jumlah offers (optional)
    - min: Minimum jumlah offers (optional)
    - aff_sub4: Data tambahan (optional)
    - aff_sub5: Data tambahan (optional)
    
    Note: IP akan otomatis diambil dari request pengguna
    """
    
    try:
        # Ambil aff_id jika ada (opsional)
        aff_id = request.args.get('aff_id')
        
        # Validasi aff_id hanya jika diberikan
        if aff_id and aff_id not in AFF_IDS:
            return jsonify({
                'success': False,
                'error': f'Invalid aff_id. Available: {", ".join(AFF_IDS.keys())}'
            }), 400
        
        # Ambil IP dan User Agent otomatis dari request
        ip = get_client_ip()
        user_agent = request.headers.get('User-Agent', '')
        
        # Validasi parameter wajib
        if not ip:
            return jsonify({
                'success': False,
                'error': 'IP address is required'
            }), 400
            
        if not user_agent:
            return jsonify({
                'success': False,
                'error': 'User agent is required'
            }), 400
        
        # Siapkan parameter untuk Applocked API
        params = {
            'ip': ip,
            'user_agent': user_agent
        }
        
        # Tambahkan aff_id jika diberikan
        if aff_id:
            params['aff_id'] = aff_id
        
        # Tambahkan parameter optional jika ada
        optional_params = ['ctype', 'max', 'min', 'aff_sub4', 'aff_sub5']
        for param in optional_params:
            value = request.args.get(param)
            if value:
                params[param] = value
        
        # Buat URL lengkap
        url = f"{APPLOCKED_ENDPOINT}?{urlencode(params)}"
        
        # Setup headers dengan Authorization
        headers = {
            'Authorization': f'Bearer {APPLOCKED_API_KEY}'
        }
        
        # Lakukan request ke Applocked API
        response = requests.get(url, headers=headers, timeout=10)
        
        # Check for error
        if response.status_code != 200:
            return jsonify({
                'success': False,
                'error': f'Applocked API returned status code {response.status_code}'
            }), response.status_code
        
        # Parse JSON response
        data = response.json()
        
        # Tambahkan aff_id ke response untuk tracking (jika ada)
        if data.get('success') and data.get('offers'):
            if aff_id:
                data['aff_id'] = aff_id
            data['total_offers'] = len(data['offers'])
        
        # Return response
        return jsonify(data), 200
        
    except requests.exceptions.Timeout:
        return jsonify({
            'success': False,
            'error': 'Request timeout'
        }), 504
        
    except requests.exceptions.RequestException as e:
        return jsonify({
            'success': False,
            'error': f'Request error: {str(e)}'
        }), 500
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500


@app.route('/api/offers/cpi', methods=['GET'])
def get_cpi_offers():
    """
    Endpoint khusus untuk CPI offers
    
    Query Parameters:
    - aff_id: Affiliate ID (abx2sw atau pcng2s2) - OPTIONAL
    - max: Maksimum jumlah offers (optional)
    - min: Minimum jumlah offers (optional)
    
    Note: IP dan User Agent akan otomatis diambil dari request pengguna
    """
    try:
        # Ambil aff_id jika ada (opsional)
        aff_id = request.args.get('aff_id')
        
        # Validasi aff_id hanya jika diberikan
        if aff_id and aff_id not in AFF_IDS:
            return jsonify({
                'success': False,
                'error': f'Invalid aff_id. Available: {", ".join(AFF_IDS.keys())}'
            }), 400
        
        # Ambil IP dan User Agent otomatis dari request
        ip = get_client_ip()
        user_agent = request.headers.get('User-Agent', '')
        
        # Siapkan parameter untuk Applocked API
        params = {
            'ip': ip,
            'user_agent': user_agent,
            'ctype': '15'  # CPI only
        }
        
        # Tambahkan aff_id jika diberikan
        if aff_id:
            params['aff_id'] = aff_id
        
        # Tambahkan parameter optional jika ada
        optional_params = ['max', 'min', 'aff_sub4', 'aff_sub5']
        for param in optional_params:
            value = request.args.get(param)
            if value:
                params[param] = value
        
        # Buat URL lengkap
        url = f"{APPLOCKED_ENDPOINT}?{urlencode(params)}"
        
        # Setup headers dengan Authorization
        headers = {
            'Authorization': f'Bearer {APPLOCKED_API_KEY}'
        }
        
        # Lakukan request ke Applocked API
        response = requests.get(url, headers=headers, timeout=10)
        
        # Parse dan return response
        data = response.json()
        
        # Tambahkan info ke response
        if data.get('success') and data.get('offers'):
            if aff_id:
                data['aff_id'] = aff_id
            data['total_offers'] = len(data['offers'])
            data['offer_type'] = 'CPI'
        
        return jsonify(data), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500


@app.route('/api/offers/filtered', methods=['POST'])
def get_filtered_offers():
    """
    Endpoint untuk mendapatkan offers dengan filter lebih kompleks
    
    Body JSON:
    {
        "aff_id": "abx2sw",  // OPTIONAL
        "ctype": 15,
        "max": 10,
        "filters": {
            "country": "US",
            "device": "Android",
            "min_payout": 0.30
        }
    }
    
    Note: IP dan User Agent akan otomatis diambil dari request pengguna
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'Request body is required'
            }), 400
        
        # Ambil aff_id jika ada (opsional)
        aff_id = data.get('aff_id')
        
        # Validasi aff_id hanya jika diberikan
        if aff_id and aff_id not in AFF_IDS:
            return jsonify({
                'success': False,
                'error': f'Invalid aff_id. Available: {", ".join(AFF_IDS.keys())}'
            }), 400
        
        # Ambil IP dan User Agent otomatis dari request
        ip = get_client_ip()
        user_agent = request.headers.get('User-Agent', '')
        
        params = {
            'ip': ip,
            'user_agent': user_agent
        }
        
        # Tambahkan aff_id jika diberikan
        if aff_id:
            params['aff_id'] = aff_id
        
        # Tambahkan parameter optional
        for key in ['ctype', 'max', 'min', 'aff_sub4', 'aff_sub5']:
            if key in data:
                params[key] = data[key]
        
        url = f"{APPLOCKED_ENDPOINT}?{urlencode(params)}"
        headers = {'Authorization': f'Bearer {APPLOCKED_API_KEY}'}
        
        response = requests.get(url, headers=headers, timeout=10)
        response_data = response.json()
        
        if not response_data.get('success'):
            return jsonify(response_data), 200
        
        # Apply filters jika ada
        filters = data.get('filters', {})
        offers = response_data.get('offers', [])
        
        if filters:
            filtered_offers = []
            for offer in offers:
                # Filter by country
                if 'country' in filters:
                    countries = offer.get('country', '').split(',')
                    if filters['country'] not in countries:
                        continue
                
                # Filter by device
                if 'device' in filters:
                    if filters['device'] not in offer.get('device', ''):
                        continue
                
                # Filter by minimum payout
                if 'min_payout' in filters:
                    payout = float(offer.get('payout', 0))
                    if payout < float(filters['min_payout']):
                        continue
                
                filtered_offers.append(offer)
            
            response_data['offers'] = filtered_offers
            response_data['total_filtered'] = len(filtered_offers)
            if aff_id:
                response_data['aff_id'] = aff_id
        
        return jsonify(response_data), 200
        
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Server error: {str(e)}'
        }), 500


@app.route('/api/offers/<aff_id>', methods=['GET'])
def get_offers_by_aff(aff_id):
    """
    Endpoint shortcut dengan aff_id di URL
    
    Usage: /api/offers/abx2sw?ctype=15&max=10
    """
    if aff_id not in AFF_IDS:
        return jsonify({
            'success': False,
            'error': f'Invalid aff_id. Available: {", ".join(AFF_IDS.keys())}'
        }), 400
    
    # Copy semua query parameters dan tambahkan aff_id
    args = request.args.to_dict()
    args['aff_id'] = aff_id
    
    # Buat request baru dengan aff_id
    with app.test_request_context(f'/api/offers', query_string=args):
        from flask import request as temp_request
        # Salin headers dari request asli
        for key, value in request.headers:
            temp_request.headers.environ[f'HTTP_{key.upper().replace("-", "_")}'] = value
        return get_offers()


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'service': 'Applocked Flask API'
    }), 200


@app.errorhandler(404)
def not_found(e):
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404


if __name__ == '__main__':
    # Jalankan aplikasi
    # Untuk production, gunakan gunicorn atau server WSGI lainnya
    app.run(debug=True, host='0.0.0.0', port=5000)

