from flask import jsonify
from mongoengine.errors import (
    ValidationError, DoesNotExist, NotUniqueError, OperationError
)


def register_error_handlers(app):

    @app.errorhandler(400)
    def bad_request(e):
        return jsonify({"success": False, "message": "Bad request", "data": None, "errors": [str(e)]}), 400

    @app.errorhandler(401)
    def unauthorized(e):
        return jsonify({"success": False, "message": "Unauthorized", "data": None, "errors": [str(e)]}), 401

    @app.errorhandler(403)
    def forbidden(e):
        return jsonify({"success": False, "message": "Forbidden", "data": None, "errors": [str(e)]}), 403

    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"success": False, "message": "Resource not found", "data": None, "errors": [str(e)]}), 404

    @app.errorhandler(405)
    def method_not_allowed(e):
        return jsonify({"success": False, "message": "Method not allowed", "data": None, "errors": [str(e)]}), 405

    @app.errorhandler(413)
    def request_entity_too_large(e):
        return jsonify({"success": False, "message": "File too large (max 5 MB)", "data": None, "errors": []}), 413

    @app.errorhandler(422)
    def unprocessable(e):
        return jsonify({"success": False, "message": "Unprocessable entity", "data": None, "errors": ["UNPROCESSABLE"]}), 422

    @app.errorhandler(500)
    def internal_error(e):
        app.logger.exception("Internal server error")
        return jsonify({"success": False, "message": "Internal server error", "data": None, "errors": ["INTERNAL_ERROR"]}), 500

    @app.errorhandler(ValidationError)
    def mongoengine_validation(e):
        return jsonify({"success": False, "message": "Validation error", "data": None, "errors": ["VALIDATION_ERROR"]}), 422

    @app.errorhandler(DoesNotExist)
    def mongoengine_not_found(e):
        return jsonify({"success": False, "message": "Resource not found", "data": None, "errors": ["NOT_FOUND"]}), 404

    @app.errorhandler(NotUniqueError)
    def mongoengine_not_unique(e):
        return jsonify({"success": False, "message": "Duplicate resource", "data": None, "errors": ["DUPLICATE"]}), 409

    @app.errorhandler(OperationError)
    def mongoengine_operation(e):
        app.logger.exception("Database operation failed")
        return jsonify({"success": False, "message": "Database operation failed", "data": None, "errors": ["DATABASE_ERROR"]}), 500
