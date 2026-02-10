import chromadb
import os
from dotenv import load_dotenv

load_dotenv()

# Configuration
CHROMA_DB_PATH = os.getenv("CHROMA_DB_PATH", "./chroma_db")

def ingest_synthetic_data():
    client = chromadb.PersistentClient(path=CHROMA_DB_PATH)
    
    # 20 docs per domain
    data_map = {
        "tech_docs": [
            {"id": f"tech_{i}", "text": f"Engineering Doc {i}: Details about service {i%5} implementation using {['gRPC', 'REST', 'GraphQL', 'WebSockets', 'WebRTC'][i%5]} protocol.", "meta": {"dept": "Engineer"}} for i in range(20)
        ],
        "apis": [
            {"id": f"api_{i}", "text": f"API Specification {i}: Endpoint /v1/resource/{i} handles {['GET', 'POST', 'PUT', 'DELETE', 'PATCH'][i%5]} requests for the {['Inventory', 'Billing', 'User', 'Notification', 'Search'][i%5]} service.", "meta": {"dept": "Engineer"}} for i in range(20)
        ],
        "faqs": [
            {"id": f"faq_{i}", "text": f"FAQ {i}: To solve issues with {['Login', 'Payment', 'Dashboard', 'Password', 'Email'][i%5]}, please follow the {i}-step guide in the help center.", "meta": {"dept": "Support"}} for i in range(20)
        ],
        "troubleshooting": [
            {"id": f"ts_{i}", "text": f"Troubleshooting Guide {i}: If error code {500+i} occurs, check the {['Database availability', 'Network connectivity', 'Memory usage', 'Disk space', 'SSL certificates'][i%5]}.", "meta": {"dept": "Support"}} for i in range(20)
        ],
        "runbooks": [
            {"id": f"rb_{i}", "text": f"Ops Runbook {i}: Procedure for {['Rolling restart', 'Database migration', 'Cache invalidation', 'Log rotation', 'Security patching'][i%5]} in the {['EU-West', 'US-East', 'AP-South', 'SA-East', 'US-West'][i%5]} region.", "meta": {"dept": "Ops"}} for i in range(20)
        ],
        "infra": [
            {"id": f"infra_{i}", "text": f"Infrastructure Spec {i}: The {['Load Balancer', 'Kubernetes Cluster', 'VPC', 'Subnet', 'NAT Gateway'][i%5]} for the {['Production', 'Staging', 'QA', 'Dev', 'Sandbox'][i%5]} environment is configured with {['2 replicas', 'Auto-scaling enabled', 'High availability', 'Encrypted disks', 'Private endpoints'][i%5]}.", "meta": {"dept": "Ops"}} for i in range(20)
        ],
        "policies": [
            {"id": f"pol_{i}", "text": f"Policy {i}: Security standard for {['Remote access', 'Device encryption', 'Third-party tools', 'Social media use', 'Incident reporting'][i%5]} requires {['Monthly audit', '2FA enabled', 'Manager approval', 'Official hardware', 'Signed NDA'][i%5]}.", "meta": {"dept": "Security"}} for i in range(20)
        ],
        "audits": [
            {"id": f"audit_{i}", "text": f"Audit Finding {i}: The {['Physical security', 'Network perimeter', 'Access controls', 'Disaster recovery', 'Backup integrity'][i%5]} assessment from {2020 + (i%5)} shows {['Compliant', 'Minor issue', 'Recommendation', 'Significant gap', 'Full pass'][i%5]}.", "meta": {"dept": "Security"}} for i in range(20)
        ]
    }

    print(f"Initializing bulk ingestion of 160 docs to {CHROMA_DB_PATH}...")
    
    for coll_name, docs in data_map.items():
        print(f"Processing collection: {coll_name}")
        collection = client.get_or_create_collection(name=coll_name)
        
        ids = [doc["id"] for doc in docs]
        texts = [doc["text"] for doc in docs]
        metadatas = [doc["meta"] for doc in docs]
        
        collection.upsert(ids=ids, documents=texts, metadatas=metadatas)
        print(f"  Successfully ingested 20 documents to {coll_name}.")

    print("\n✅ Bulk Ingestion complete.")

if __name__ == "__main__":
    ingest_synthetic_data()
