const { Pool } = require('pg');
const pool = new Pool({
  user: 'clark',
  host: '199.244.49.83',
  database: 'swingsocialdb',
  password: 'Bmw740il#$',
  port: 5432,
});

async function run() {
  const query = `
    DROP FUNCTION IF EXISTS public.admin_getalldata();
    CREATE OR REPLACE FUNCTION public.admin_getalldata()
     RETURNS TABLE("Id" uuid, "Username" text, "Title" text, "Price" numeric, "CreatedAt" timestamp with time zone, "Avatar" text, "AvatarRanking" text, "AccountType" text, "AppOrWeb" text, "Email" text, "DateOfBirth" timestamp with time zone, "PartnerDateOfBirth" timestamp with time zone, "Location" text, "PartnerGender" text, "Gender" text, "Tagline" text, "ProfileBanner" text, "Phone" text, "Questionable" integer, "EmailVerified" integer, "Promocode" text, "Age" integer, "PartnerName" text, "PartnerAge" integer, "FirstName" text, "LastName" text, "Password" text, "CancelledAt" timestamp with time zone)
     LANGUAGE plpgsql
    AS $function$
    /************************************************************************
     Name: public.web_getalldata
     	DROP FUNCTION public.admin_getalldata()
     Returns many fields 
      
      
     select * From public.admin_getalldata()
      
    
     ***********************************************************************
     11/27/2024				created function							CHV
     1/26/2025				added tagline								CHV
     2/22/25				added EmailVerified							CHV
     05/06/25               added CancelledAt                           AI
     *********************************************************************/
    Begin
    			return QUERY
    		Select 	
    				up."Id"
    				,up."Username"
    				,COALESCE(sp2."Title" ,'Free Member') as  "Title"
    				,COALESCE(sp."Price" ,0) as "Price"
    				,u."CreatedAt"
    /*				,case when up."CreatedAt"='-infinity' then up."ModifiedAt" 
    				 	else up."CreatedAt" 
    				 end as "CreatedAt"
    */				 				
    				,COALESCE(up."Avatar",'') as "Avatar"
    				,COALESCE(up."AvatarRanking",'') as "AvatarRanking"
    				,up."AccountType"
    				,up."AppOrWeb"
    				,u."Email"
    				,up."DateOfBirth"
    				,up."PartnerDateOfBirth"
    				,up."Location"
    				,up."PartnerGender" 
    				,up."Gender"
    				,up."Tagline"
    				,up."ProfileBanner"
    				,u."Phone"
    				,up."Questionable"
    				,up."EmailVerified"
    				,up."Promocode"
    				,up."Age" 
    				,up."PartnerName" 
    				,up."PartnerAge" 
    				,u."FirstName" 
    				,u."LastName" 
    				,u."Password" 
                    ,tp."CancelledAt"
    			FROM "UserProfiles" up
    			inner join "Users" u on u."Id"=up."UserId" 
    			left outer join "TenantUsers" tu on tu."UserId" =u."Id"  
    			left outer join "Tenants" te on te."Id" =tu."TenantId" 
    			left outer join "TenantProducts" tp on tp."TenantId" =te."Id" 
    			left outer join "SubscriptionPrices" sp on tp."SubscriptionPriceId" =sp."Id" 
    			left outer join "SubscriptionProducts" sp2 on sp2."Id" =sp."SubscriptionProductId" 
    
    		order by u."CreatedAt" desc;
    		
    		END;
    		$function$
    ;
  `;
  try {
    await pool.query(query);
    console.log("Function admin_getalldata updated successfully.");
  } catch (err) {
    console.error("Error updating function:", err);
  } finally {
    pool.end();
  }
}
run();
