import os

from flask import Blueprint, abort, current_app, send_from_directory

uploads_bp = Blueprint("uploads", __name__)

_MIME = {
    "png": "image/png",
    "jpg": "image/jpeg",
    "jpeg": "image/jpeg",
    "gif": "image/gif",
    "webp": "image/webp",
}


@uploads_bp.get("/<path:subpath>")
def serve_upload(subpath):
    if not subpath or ".." in subpath.split("/"):
        abort(404)

    root = os.path.abspath(current_app.config["UPLOAD_FOLDER"])
    target = os.path.abspath(os.path.join(root, subpath))
    try:
        inside = os.path.commonpath([root, target]) == root
    except ValueError:
        inside = False
    if not inside or not os.path.isfile(target):
        abort(404)

    ext = target.rsplit(".", 1)[-1].lower()
    response = send_from_directory(
        os.path.dirname(target),
        os.path.basename(target),
        mimetype=_MIME.get(ext, "application/octet-stream"),
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Cache-Control"] = "public, max-age=86400"
    return response
