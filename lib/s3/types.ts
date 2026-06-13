export type ParsedAuthorizationHeader = {
  algorithm: string;
  accessKeyId: string;
  credentialDate: string;
  region: string;
  service: string;
  signedHeaders: string[];
  signature: string;
};

export type ParsedPresignedQueryAuthorization = {
  algorithm: string;
  accessKeyId: string;
  credentialDate: string;
  region: string;
  service: string;
  signedHeaders: string[];
  signature: string;
  amzDate: string;
  expiresSeconds: number;
};

export type S3Principal = {
  actorType: "service_account";
  actorId: string;
  actorName: string;
  accessKey: string;
  isActive: boolean;
};

export type ParsedListObjectsV2Params = {
  prefix?: string;
  rawContinuationToken?: string;
  continuationToken?: string;
  startAfter?: string;
  maxKeys: number;
};
