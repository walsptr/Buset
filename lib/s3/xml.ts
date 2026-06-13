import { S3_XML_NAMESPACE } from "@/lib/s3/constants";

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export function buildS3ErrorXml(input: {
  code: string;
  message: string;
  requestId?: string;
  resource?: string;
}) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<Error>
  <Code>${escapeXml(input.code)}</Code>
  <Message>${escapeXml(input.message)}</Message>
  <Resource>${escapeXml(input.resource ?? "/s3")}</Resource>
  <RequestId>${escapeXml(input.requestId ?? "buset")}</RequestId>
</Error>`;
}

export function buildListBucketsXml(
  buckets: Array<{
    id: string;
    name: string;
    createdAt: Date;
  }>
) {
  const bucketXml = buckets
    .map(
      (bucket) => `<Bucket>
      <Name>${escapeXml(bucket.name)}</Name>
      <CreationDate>${bucket.createdAt.toISOString()}</CreationDate>
    </Bucket>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<ListAllMyBucketsResult xmlns="${S3_XML_NAMESPACE}">
  <Owner>
    <ID>buset</ID>
    <DisplayName>Buset</DisplayName>
  </Owner>
  <Buckets>
    ${bucketXml}
  </Buckets>
</ListAllMyBucketsResult>`;
}

export function buildListObjectsV2Xml(input: {
  bucketName: string;
  prefix?: string;
  continuationToken?: string;
  nextContinuationToken?: string;
  startAfter?: string;
  maxKeys: number;
  keyCount: number;
  isTruncated: boolean;
  contents: Array<{
    key: string;
    etag: string;
    size: bigint;
    lastModified: Date;
  }>;
}) {
  const contentsXml = input.contents
    .map(
      (item) => `<Contents>
      <Key>${escapeXml(item.key)}</Key>
      <LastModified>${item.lastModified.toISOString()}</LastModified>
      <ETag>&quot;${escapeXml(item.etag)}&quot;</ETag>
      <Size>${item.size.toString()}</Size>
      <StorageClass>STANDARD</StorageClass>
    </Contents>`
    )
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<ListBucketResult xmlns="${S3_XML_NAMESPACE}">
  <Name>${escapeXml(input.bucketName)}</Name>
  <Prefix>${escapeXml(input.prefix ?? "")}</Prefix>
  <KeyCount>${input.keyCount}</KeyCount>
  <MaxKeys>${input.maxKeys}</MaxKeys>
  <IsTruncated>${input.isTruncated}</IsTruncated>
  <ContinuationToken>${escapeXml(input.continuationToken ?? "")}</ContinuationToken>
  <NextContinuationToken>${escapeXml(input.nextContinuationToken ?? "")}</NextContinuationToken>
  <StartAfter>${escapeXml(input.startAfter ?? "")}</StartAfter>
  ${contentsXml}
</ListBucketResult>`;
}
