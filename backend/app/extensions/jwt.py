from flask_jwt_extended import JWTManager

jwt = JWTManager()


def init_jwt(app):
    jwt.init_app(app)

    @jwt.expired_token_loader
    def expired_token_callback(jwt_header, jwt_payload):
        from flask import jsonify
        return jsonify({"success": False, "message": "Token has expired", "errors": ["TOKEN_EXPIRED"]}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(error):
        from flask import jsonify
        return jsonify({"success": False, "message": "Invalid token", "data": None, "errors": ["INVALID_TOKEN"]}), 401

    @jwt.unauthorized_loader
    def missing_token_callback(error):
        from flask import jsonify
        return jsonify({"success": False, "message": "Authorization token required", "data": None, "errors": ["MISSING_TOKEN"]}), 401
