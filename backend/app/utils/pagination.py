from flask import request


def get_pagination_params(default_per_page: int = 20, max_per_page: int = 100):
    try:
        page     = max(1, int(request.args.get("page", 1)))
        per_page = min(max_per_page, max(1, int(request.args.get("per_page", default_per_page))))
    except (ValueError, TypeError):
        page, per_page = 1, default_per_page
    return page, per_page


def paginate_queryset(queryset, page: int, per_page: int):
    total  = queryset.count()
    items  = queryset.skip((page - 1) * per_page).limit(per_page)
    return list(items), total
