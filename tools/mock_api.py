#!/usr/bin/env python3
import json
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import urlparse
from datetime import datetime, timedelta


def parse_body(handler: BaseHTTPRequestHandler):
    length = int(handler.headers.get('Content-Length', '0') or '0')
    if length == 0:
        return {}
    try:
        raw = handler.rfile.read(length).decode('utf-8')
        obj = json.loads(raw) if raw else {}
        # unwrap axios interceptor body: { data: <payload> }
        if isinstance(obj, dict) and 'data' in obj:
            return obj['data']
        return obj
    except Exception:
        return {}


def json_response(handler: BaseHTTPRequestHandler, payload: dict, status: int = 200):
    origin = handler.headers.get('Origin', '*')
    body = json.dumps(payload).encode('utf-8')
    handler.send_response(status)
    handler.send_header('Content-Type', 'application/json; charset=utf-8')
    handler.send_header('Access-Control-Allow-Origin', origin)
    handler.send_header('Access-Control-Allow-Credentials', 'true')
    handler.send_header('Access-Control-Allow-Headers', 'Content-Type, Lang, Calculation, X-Requested-With, Accept-Language')
    handler.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
    handler.send_header('Content-Length', str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def ok(data=None, page=None):
    resp = {"code": 20000, "message": "", "data": data if data is not None else {}, "authVersion": 0}
    if page is not None:
        resp['page'] = page
    return resp


def gen_series(date_start: str, date_end: str):
    try:
        ds = datetime.strptime(date_start, '%Y-%m-%d')
        de = datetime.strptime(date_end, '%Y-%m-%d')
    except Exception:
        de = datetime.utcnow()
        ds = de - timedelta(days=6)
    cur = ds
    out = []
    while cur <= de:
        out.append({
            "date": cur.strftime('%Y-%m-%d'),
            "organicRank": max(1, 20 - (cur - ds).days % 10),
            "adRank": (cur - ds).days % 5 + 1,
            "page": 1,
            "impressions": 200 + (cur - ds).days * 10,
            "clicks": 8 + (cur - ds).days,
            "ctr": 0.04,
            "adImpressions": 120 + (cur - ds).days * 5,
            "adClicks": 6 + (cur - ds).days // 2,
            "adCtr": 0.05,
            "revenue": 10000 + (cur - ds).days * 500,
            "orders": 2 + (cur - ds).days // 3,
            "price": 128000,
            "availability": "in_stock"
        })
        cur += timedelta(days=1)
    return out


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        # quieter logs
        return

    def do_OPTIONS(self):
        origin = self.headers.get('Origin', '*')
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', origin)
        self.send_header('Access-Control-Allow-Credentials', 'true')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Lang, Calculation, X-Requested-With, Accept-Language')
        self.send_header('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        self.end_headers()

    def do_POST(self):
        path = urlparse(self.path).path
        data = parse_body(self)

        # Dispatch
        if path == '/api/item/search-item':
            page = int(data.get('page', 1) or 1)
            page_size = int(data.get('pageSize', 30) or 30)
            total = 87
            items = [{
                "productId": f"ITM_{1000 + i}",
                "title": f"モック商品 {i}",
                "imageUrl": "https://via.placeholder.com/140",
                "price": 128000 + i * 100,
                "brandId": "BR12345",
                "brandName": "MockBrand",
                "shopId": "SHP9999",
                "shopName": "MockShop",
                "categoryId": "100000/200000",
                "categoryName": "ノートPC",
                "metrics": {
                    "revenue": 800000 + i * 1000,
                    "totalSales": 20 + i,
                    "impressions": 100000 + i * 100,
                    "clicks": 4000 + i * 10,
                    "ctr": 0.04,
                    "conversionRate": 0.01,
                    "organicRank": 10 + i % 5,
                    "adRank": 2 + i % 3
                },
                "highlight": {"title": [data.get('filter', {}).get('keyword', '')], "matchedFields": ["title"]},
                "lastUpdated": datetime.utcnow().strftime('%Y-%m-%d')
            } for i in range(min(page_size, max(0, total - (page - 1) * page_size)))]
            return json_response(self, ok({"list": items}, page={"page": page, "pageSize": page_size, "total": total}))

        if path == '/api/item/get-keyword-recommend':
            lst = [
                {
                    "keyword": "ゲーミングノート",
                    "source": "related_search",
                    "searchVolume": 54000,
                    "competitionIndex": 0.62,
                    "clickShare": 0.08,
                    "estCtr": 0.045,
                    "estCvr": 0.012,
                    "estRevenue": 320000,
                    "current": {"organicRank": 9, "adRank": 2},
                    "score": 0.78,
                    "isTracked": False,
                    "lastSeen": datetime.utcnow().strftime('%Y-%m-%d')
                },
                {
                    "keyword": "RTX4060 ノート",
                    "source": "title_ngram",
                    "searchVolume": 18000,
                    "competitionIndex": 0.48,
                    "clickShare": 0.06,
                    "estCtr": 0.052,
                    "estCvr": 0.014,
                    "estRevenue": 210000,
                    "current": {"organicRank": 15, "adRank": None},
                    "score": 0.73,
                    "isTracked": True,
                    "lastSeen": datetime.utcnow().strftime('%Y-%m-%d')
                }
            ]
            return json_response(self, ok({"list": lst}))

        if path == '/api/item/set-keyword-track':
            return json_response(self, ok({
                "registered": data.get('keywords', []),
                "skipped": [],
                "nextRunAt": (datetime.utcnow() + timedelta(minutes=5)).strftime('%Y-%m-%dT%H:%M:%SZ')
            }))

        if path == '/api/item/get-keyword-track-list':
            page = int(data.get('page', 1) or 1)
            page_size = int(data.get('pageSize', 100) or 100)
            total = 2
            lst = [
                {
                    "trackId": "TRK_001",
                    "keyword": "ゲーミングノート",
                    "searchType": "both",
                    "device": data.get('device', 'pc'),
                    "locale": data.get('locale', 'JP'),
                    "latest": {"checkedAt": datetime.utcnow().strftime('%Y-%m-%d'), "organicRank": 8, "adRank": 2, "impressions": 4200, "clicks": 160, "ctr": 0.038},
                    "schedule": {"enabled": True, "time": "02:30", "timezone": "Asia/Tokyo"},
                    "status": "active",
                    "notes": "主力KW"
                },
                {
                    "trackId": "TRK_002",
                    "keyword": "rtx4060 ノート",
                    "searchType": "organic",
                    "device": data.get('device', 'pc'),
                    "locale": data.get('locale', 'JP'),
                    "latest": {"checkedAt": datetime.utcnow().strftime('%Y-%m-%d'), "organicRank": 14, "adRank": None, "impressions": 2200, "clicks": 90, "ctr": 0.041},
                    "schedule": {"enabled": False},
                    "status": "paused",
                    "notes": ""
                }
            ][0:page_size]
            return json_response(self, ok({"list": lst}, page={"page": page, "pageSize": page_size, "total": total}))

        if path == '/api/item/get-keyword-track-metrics':
            ds = data.get('date_start', '2025-06-01')
            de = data.get('date_end', '2025-06-07')
            series = gen_series(ds, de)
            total = {
                "impressions": sum(x['impressions'] for x in series),
                "clicks": sum(x['clicks'] for x in series),
                "adImpressions": sum(x['adImpressions'] for x in series),
                "adClicks": sum(x['adClicks'] for x in series),
                "revenue": sum(x['revenue'] for x in series),
                "orders": sum(x['orders'] for x in series)
            }
            avg = {
                "organicRank": round(sum(x['organicRank'] for x in series) / len(series), 2),
                "adRank": round(sum((x['adRank'] or 0) for x in series) / len(series), 2),
                "ctr": round(sum(x['ctr'] for x in series) / len(series), 3),
                "adCtr": round(sum(x['adCtr'] for x in series) / len(series), 3)
            }
            return json_response(self, ok({"series": series, "total": total, "average": avg}))

        if path == '/api/item/get-keyword-rank-hourly':
            # Optional: hourly rank series for a keyword (for keywordApearDetail)
            kw = (data.get('keyword') or '').strip()
            hours = [f"{i:02d}:00" for i in range(24)]
            series = [max(1, 1 + abs(12 - i) + (i % 5)) for i in range(24)]
            out = [{"time": h, "rank": series[i]} for i, h in enumerate(hours)]
            return json_response(self, ok({"keyword": kw, "series": out}))

        if path == '/api/item/update-keyword-track':
            return json_response(self, ok({"updated": True}))

        if path == '/api/item/del-keyword-track':
            return json_response(self, ok({"deleted": True}))

        if path == '/api/item/refresh-keyword-track':
            return json_response(self, ok({"accepted": data.get('keywords', []), "runId": f"RUN_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}"}))

        if path == '/api/keyword/suggest':
            q = (data.get('q') or '').strip()
            suggestions = [q, f"{q} ノート", f"{q} ゲーミング"] if q else ["rtx ノート", "rtx4060 ノート", "ゲーミング ノート"]
            return json_response(self, ok(suggestions))

        # Pages use these existing item APIs
        if path == '/api/item/get-item-info':
            lst = [{
                "info": {"item_image": "https://via.placeholder.com/140"},
                "item_image": "https://via.placeholder.com/140",
                "cid_path_title": "電子機器 » パソコン » ノートPC"
            }]
            return json_response(self, ok({"list": lst}))

        if path == '/api/item/get-catalogs':
            list_ = [{"catalog_title": "ALL", "catalog_id": 0}, {"catalog_title": "特集", "catalog_id": 1}]
            return json_response(self, ok({"list": list_}))

        if path == '/api/item/get-item-trend-detail':
            cr = [{"cid_path_title": "電子機器 » パソコン » ノートPC"}]
            return json_response(self, ok({"category_rank": cr}))

        # default 404
        return json_response(self, {"code": 40400, "message": f"Not Found: {path}", "data": {}, "authVersion": 0}, status=404)


def run(host='127.0.0.1', port=5000):
    httpd = HTTPServer((host, port), Handler)
    print(f"Mock API server listening on http://{host}:{port}/api ...")
    httpd.serve_forever()


if __name__ == '__main__':
    run()
