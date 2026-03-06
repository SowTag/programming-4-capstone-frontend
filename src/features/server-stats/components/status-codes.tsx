import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '#/components/ui/popover.tsx'
import { InfoIcon } from 'lucide-react'

// Sourced from MDN at https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status
const HTTP_STATUS_INFO: Record<string, { name: string; description: string }> =
  {
    '100': {
      name: 'Continue',
      description:
        'This interim response indicates that the client should continue the request or ignore the response if the request is already finished.',
    },
    '101': {
      name: 'Switching Protocols',
      description:
        'This code is sent in response to an Upgrade request header from the client and indicates the protocol the server is switching to.',
    },
    '102': {
      name: 'Processing',
      description:
        'This code was used in WebDAV contexts to indicate that a request has been received by the server, but no status was available at the time of the response.',
    },
    '103': {
      name: 'Early Hints',
      description:
        'This status code is primarily intended to be used with the Link header, letting the user agent start preloading resources while the server prepares a response.',
    },
    '200': {
      name: 'OK',
      description:
        'The request succeeded. The result and meaning of success depends on the HTTP method used.',
    },
    '201': {
      name: 'Created',
      description:
        'The request succeeded, and a new resource was created as a result. This is typically the response sent after POST requests.',
    },
    '202': {
      name: 'Accepted',
      description:
        'The request has been received but not yet acted upon. It is intended for cases where another process or server handles the request.',
    },
    '203': {
      name: 'Non-Authoritative Information',
      description:
        'This response code means the returned metadata is not exactly the same as is available from the origin server, but is collected from a local or a third-party copy.',
    },
    '204': {
      name: 'No Content',
      description:
        'There is no content to send for this request, but the headers are useful.',
    },
    '205': {
      name: 'Reset Content',
      description:
        'Tells the user agent to reset the document which sent this request.',
    },
    '206': {
      name: 'Partial Content',
      description:
        'This response code is used in response to a range request when the client has requested a part or parts of a resource.',
    },
    '207': {
      name: 'Multi-Status',
      description:
        'Conveys information about multiple resources, for situations where multiple status codes might be appropriate.',
    },
    '208': {
      name: 'Already Reported',
      description:
        'Used inside a <dav:propstat> response element to avoid repeatedly enumerating the internal members of multiple bindings to the same collection.',
    },
    '226': {
      name: 'IM Used',
      description:
        'The server has fulfilled a GET request for the resource, and the response is a representation of the result of one or more instance-manipulations.',
    },
    '300': {
      name: 'Multiple Choices',
      description:
        'The request has more than one possible response and the user agent or user should choose one of them.',
    },
    '301': {
      name: 'Moved Permanently',
      description:
        'The URL of the requested resource has been changed permanently. The new URL is given in the response.',
    },
    '302': {
      name: 'Found',
      description:
        'This response code means that the URI of requested resource has been changed temporarily.',
    },
    '303': {
      name: 'See Other',
      description:
        'The server sent this response to direct the client to get the requested resource at another URI with a GET request.',
    },
    '304': {
      name: 'Not Modified',
      description:
        'This is used for caching purposes. It tells the client that the response has not been modified, so the client can continue to use the same cached version.',
    },
    '305': {
      name: 'Use Proxy',
      description:
        'Defined in a previous version of the HTTP specification to indicate that a requested response must be accessed by a proxy. It is now deprecated.',
    },
    '306': {
      name: 'unused',
      description:
        'This response code is no longer used; but is reserved. It was used in a previous version of the HTTP/1.1 specification.',
    },
    '307': {
      name: 'Temporary Redirect',
      description:
        'The server sends this response to direct the client to get the requested resource at another URI with the same method that was used in the prior request.',
    },
    '308': {
      name: 'Permanent Redirect',
      description:
        'This means that the resource is now permanently located at another URI, specified by the Location response header.',
    },
    '400': {
      name: 'Bad Request',
      description:
        'The server cannot or will not process the request due to something that is perceived to be a client error.',
    },
    '401': {
      name: 'Unauthorized',
      description:
        "Semantically this response means 'unauthenticated'. The client must authenticate itself to get the requested response.",
    },
    '402': {
      name: 'Payment Required',
      description:
        'The initial purpose of this code was for digital payment systems, however this status code is rarely used.',
    },
    '403': {
      name: 'Forbidden',
      description:
        'The client does not have access rights to the content; that is, it is unauthorized, so the server is refusing to give the requested resource.',
    },
    '404': {
      name: 'Not Found',
      description:
        'The server cannot find the requested resource. In the browser, this means the URL is not recognized.',
    },
    '405': {
      name: 'Method Not Allowed',
      description:
        'The request method is known by the server but is not supported by the target resource.',
    },
    '406': {
      name: 'Not Acceptable',
      description:
        "This response is sent when the web server doesn't find any content that conforms to the criteria given by the user agent.",
    },
    '407': {
      name: 'Proxy Authentication Required',
      description:
        'This is similar to 401 Unauthorized but authentication is needed to be done by a proxy.',
    },
    '408': {
      name: 'Request Timeout',
      description:
        'This response is sent on an idle connection by some servers, even without any previous request by the client.',
    },
    '409': {
      name: 'Conflict',
      description:
        'This response is sent when a request conflicts with the current state of the server.',
    },
    '410': {
      name: 'Gone',
      description:
        'This response is sent when the requested content has been permanently deleted from server, with no forwarding address.',
    },
    '411': {
      name: 'Length Required',
      description:
        'Server rejected the request because the Content-Length header field is not defined and the server requires it.',
    },
    '412': {
      name: 'Precondition Failed',
      description:
        'In conditional requests, the client has indicated preconditions in its headers which the server does not meet.',
    },
    '413': {
      name: 'Content Too Large',
      description: 'The request body is larger than limits defined by server.',
    },
    '414': {
      name: 'URI Too Long',
      description:
        'The URI requested by the client is longer than the server is willing to interpret.',
    },
    '415': {
      name: 'Unsupported Media Type',
      description:
        'The media format of the requested data is not supported by the server.',
    },
    '416': {
      name: 'Range Not Satisfiable',
      description:
        'The ranges specified by the Range header field in the request cannot be fulfilled.',
    },
    '417': {
      name: 'Expectation Failed',
      description:
        'This response code means the expectation indicated by the Expect request header field cannot be met by the server.',
    },
    '418': {
      name: "I'm a teapot",
      description:
        'The server refuses the attempt to brew coffee with a teapot.',
    },
    '421': {
      name: 'Misdirected Request',
      description:
        'The request was directed at a server that is not able to produce a response.',
    },
    '422': {
      name: 'Unprocessable Content',
      description:
        'The request was well-formed but was unable to be followed due to semantic errors.',
    },
    '423': {
      name: 'Locked',
      description: 'The resource that is being accessed is locked.',
    },
    '424': {
      name: 'Failed Dependency',
      description: 'The request failed due to failure of a previous request.',
    },
    '425': {
      name: 'Too Early',
      description:
        'Indicates that the server is unwilling to risk processing a request that might be replayed.',
    },
    '426': {
      name: 'Upgrade Required',
      description:
        'The server refuses to perform the request using the current protocol but might be willing to do so after the client upgrades.',
    },
    '428': {
      name: 'Precondition Required',
      description:
        "The origin server requires the request to be conditional to prevent the 'lost update' problem.",
    },
    '429': {
      name: 'Too Many Requests',
      description:
        'The user has sent too many requests in a given amount of time (rate limiting).',
    },
    '431': {
      name: 'Request Header Fields Too Large',
      description:
        'The server is unwilling to process the request because its header fields are too large.',
    },
    '451': {
      name: 'Unavailable For Legal Reasons',
      description:
        'The user agent requested a resource that cannot legally be provided, such as a web page censored by a government.',
    },
    '500': {
      name: 'Internal Server Error',
      description:
        'The server has encountered a situation it does not know how to handle.',
    },
    '501': {
      name: 'Not Implemented',
      description:
        'The request method is not supported by the server and cannot be handled.',
    },
    '502': {
      name: 'Bad Gateway',
      description:
        'While working as a gateway to get a response needed to handle the request, the server got an invalid response.',
    },
    '503': {
      name: 'Service Unavailable',
      description:
        'The server is not ready to handle the request. Common causes are maintenance or overloading.',
    },
    '504': {
      name: 'Gateway Timeout',
      description:
        'This error response is given when the server is acting as a gateway and cannot get a response in time.',
    },
    '505': {
      name: 'HTTP Version Not Supported',
      description:
        'The HTTP version used in the request is not supported by the server.',
    },
    '506': {
      name: 'Variant Also Negotiates',
      description:
        'The server has an internal configuration error resulting in circular references during content negotiation.',
    },
    '507': {
      name: 'Insufficient Storage',
      description:
        'The server is unable to store the representation needed to successfully complete the request.',
    },
    '508': {
      name: 'Loop Detected',
      description:
        'The server detected an infinite loop while processing the request.',
    },
    '510': {
      name: 'Not Extended',
      description:
        'Further extensions to the request are required for the server to fulfill it.',
    },
    '511': {
      name: 'Network Authentication Required',
      description:
        'Indicates that the client needs to authenticate to gain network access.',
    },
  }

function getStatusCategory(code: number) {
  if (code < 200)
    return {
      label: 'Informational',
      bg: 'bg-blue-100 dark:bg-blue-900/40',
      text: 'text-blue-700 dark:text-blue-300',
      border: 'border-blue-200 dark:border-blue-800',
    }
  if (code < 300)
    return {
      label: 'Success',
      bg: 'bg-green-100 dark:bg-green-900/40',
      text: 'text-green-700 dark:text-green-300',
      border: 'border-green-200 dark:border-green-800',
    }
  if (code < 400)
    return {
      label: 'Redirect',
      bg: 'bg-yellow-100 dark:bg-yellow-900/40',
      text: 'text-yellow-700 dark:text-yellow-300',
      border: 'border-yellow-200 dark:border-yellow-800',
    }
  if (code < 500)
    return {
      label: 'Client Error',
      bg: 'bg-orange-100 dark:bg-orange-900/40',
      text: 'text-orange-700 dark:text-orange-300',
      border: 'border-orange-200 dark:border-orange-800',
    }
  return {
    label: 'Server Error',
    bg: 'bg-red-100 dark:bg-red-900/40',
    text: 'text-red-700 dark:text-red-300',
    border: 'border-red-200 dark:border-red-800',
  }
}

export function StatusCodesCard({
  statusCodes,
  totalRequests,
}: {
  statusCodes: Record<string, number>
  totalRequests: number
}) {
  const entries = Object.entries(statusCodes).sort((a, b) => b[1] - a[1])

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {entries.map(([code, count]) => {
        const numericCode = parseInt(code, 10)
        const pct =
          totalRequests > 0 ? ((count / totalRequests) * 100).toFixed(1) : '0'
        const info = HTTP_STATUS_INFO[code]
        const category = getStatusCategory(numericCode)

        return (
          <Card key={code} className={`${category.border}`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${category.bg} ${category.text}`}
                >
                  {code}
                </span>
                <span className="text-sm font-medium">
                  {info?.name ?? `HTTP ${code}`}
                </span>
                {info ? (
                  <Popover>
                    <PopoverTrigger className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer">
                      <InfoIcon className="size-3.5" />
                    </PopoverTrigger>
                    <PopoverContent className="w-64 text-xs text-muted-foreground">
                      {info.description}
                    </PopoverContent>
                  </Popover>
                ) : null}
              </CardTitle>
              <CardDescription className="text-xs">
                {category.label}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">{count}</div>
              <p className="text-muted-foreground text-xs">{pct}% of total</p>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
