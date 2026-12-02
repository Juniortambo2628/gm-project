<?php

namespace App\Services;

use RuntimeException;

/** A link could not be turned into a preview; the message is safe to show the admin. */
class LinkPreviewException extends RuntimeException {}
