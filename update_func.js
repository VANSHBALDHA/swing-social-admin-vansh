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
    CREATE OR REPLACE FUNCTION public.admin_downgrade_to_free(q_profileid uuid)
     RETURNS TABLE("Results" integer)
     LANGUAGE plpgsql
    AS $function$
    /************************************************************************
     Name: admin_downgrade_to_free
     
     example:  
     
     select * from admin_downgrade_to_free(profileid)
     
     select * From admin_downgrade_to_free('3c1a3569-c9b6-46b2-af76-c0a9752105a7')
    
     * ***********************************************************************
     12/01/24				created function								CHV
     05/06/24               added CancelledAt date                          AI
     *********************************************************************/
    		begin
    			
    		 update "TenantProducts" 
    			set "SubscriptionPriceId" = '68ce3e94-08d5-4338-a179-c85d34a2eea4',
                "CancelledAt" = NOW(),
                "ModifiedAt" = NOW()
    			where "Id" in (select tp."Id" 
    			 from "TenantProducts"  tp 
    			 inner join "TenantUsers" tu on tu."TenantId" =tp."TenantId" 
    			 inner join "Users" u on u."Id" =tu."UserId" 
    			 inner join "UserProfiles" up on up."UserId" =u."Id" 
    			 where up."Id" =q_profileid
    			 );
     
    			insert into admin_history ("ProfileId","Username","UserId","Modification","ModifiedBy")
    					select q_profileid as "ProfileId"
    							,up."Username"
    							,up."UserId"
    							,'Profile Downgraded to Free' as "Modification" 
    							,'Admin' as "ModifiedBy"
    					from "UserProfiles" Up
    					where "Id" =q_profileid;
    			return QUERY
    			select 1 as "Results"			;
    		END;
    $function$
    ;
  `;
  try {
    await pool.query(query);
    console.log("Function updated successfully.");
  } catch (err) {
    console.error("Error updating function:", err);
  } finally {
    pool.end();
  }
}
run();
