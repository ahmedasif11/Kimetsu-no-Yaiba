from flask import jsonify, request


def json_dict() -> dict:
    """JSON object body. Arrays and other shapes are treated as empty."""
    data = request.get_json(silent=True)
    return data if isinstance(data, dict) else {}


def success_response(data=None, message="Success", status_code=200, meta=None):
    body = {"success": True, "message": message, "data": data, "errors": []}
    if meta:
        body["meta"] = meta
    return jsonify(body), status_code


def error_response(message="An error occurred", errors=None, status_code=400):
    return jsonify({
        "success": False,
        "message": message,
        "data":    None,
        "errors":  errors or [],
    }), status_code


def status_for_errors(errors, default=400) -> int:
    text = " ".join(errors or []).lower()
    if "not found" in text:
        return 404
    if "out-of-order" in text or "already" in text:
        return 409
    return default


def paginated_response(items, total, page, per_page, message="Success"):
    return jsonify({
        "success": True,
        "message": message,
        "data":    items,
        "errors":  [],
        "meta": {
            "total":    total,
            "page":     page,
            "per_page": per_page,
            "pages":    (total + per_page - 1) // per_page,
        },
    }), 200
